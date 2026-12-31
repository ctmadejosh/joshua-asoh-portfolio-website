"""Contact form backend for juasoh.com.

API Gateway (HTTP API) calls this Lambda function for two routes:

  GET  /health   ->  {"ok": true}, for uptime checks
  POST /contact  ->  validates the message, saves it to DynamoDB, and emails
                     it to Joshua through SES with Reply-To set to the visitor

Messages that look like cold sales pitches (see spam_reasons) are still saved,
so they show up in the /inbox marked "Likely spam", but they are not emailed.

One connection can send CLIENT_LIMIT messages an hour, and only EMAIL_LIMIT a day
are emailed; the rest wait in the /inbox. These are counted here, on the server,
because anything the browser sends (like elapsed_ms) can be made up.

The message is saved *before* the email is sent, so a temporary SES problem
never loses a message. An email failure is logged as EMAIL_SEND_FAILED, which
a CloudWatch metric filter turns into an alarm (see infra/contact/monitoring.tf).

Only the standard library and boto3 are used; boto3 is built into the Lambda
Python runtime, so there is nothing to package beyond this file.
"""

from __future__ import annotations

import base64
import hashlib
import ipaddress
import json
import logging
import os
import re
import uuid
from datetime import datetime, timedelta, timezone
from typing import Any

logger = logging.getLogger()
logger.setLevel(logging.INFO)

# Field name -> (max length). Names match the website form's inputs.
LIMITS = {"user_name": 100, "user_email": 254, "subject": 150, "message": 5000}
# Deliberately simple: one @, no spaces, a dot in the domain. SES rejects
# anything truly undeliverable; this only catches obvious typos, and characters
# that could turn one Reply-To address into several.
EMAIL_RE = re.compile(r"[^@\s,;:<>()\[\]\"\\]+@[^@\s,;:<>()\[\]\"\\]+\.[^@\s,;:<>()\[\]\"\\]+")
# Line breaks and other control characters, including the Unicode line breaks.
CONTROL_RE = re.compile(r"[\x00-\x1f\x7f-\x9f\u2028\u2029]")
# Optional "where did they come from" label set by the website (utm_source,
# ?ref=, or the referring site). Untrusted, so it's reduced to a short slug.
SOURCE_RE = re.compile(r"[^a-z0-9._-]")
MAX_BODY_BYTES = 16_000

# --- Spam filter -------------------------------------------------------------
# The honeypot stops dumb bots. It doesn't stop the outreach services that
# paste the same pitch into thousands of real contact forms ("your site isn't
# ranking on Google, reply with your phone number"). These patterns describe
# that kind of pitch. Each one that matches adds a point; so do a placeholder
# subject and a form sent faster than a person can type. A message with
# SPAM_THRESHOLD points or more is kept in the inbox but not emailed, so one
# odd word in a real message is never enough on its own.
PITCH_PATTERNS = {
    "seo": r"\bseo\b|search engine optimi[sz]ation",
    "ranking_claim": r"\b(?:not|isn'?t|aren'?t)\s+(?:ranking|showing up|visible|indexed)"
    r"|first page of (?:google|bing)|top of (?:google|bing)|rank(?:ing)? (?:higher |well )?on (?:google|bing)",
    "asks_for_phone": r"\b(?:reply|respond|send|share)\b.{0,30}\b(?:your|ur)\s+"
    r"(?:contact|phone|mobile|cell|whatsapp)(?:\s+(?:number|no))?",
    "competitors": r"\byour competitors\b|\blost (?:customers|clients|leads)\b",
    "link_selling": r"\bbacklinks?\b|\blink[- ]building\b|\bguest posts?\b",
    "design_pitch": r"\b(?:redesign|revamp)\s+your (?:website|site)\b|\bweb (?:design|development) services\b",
    "lead_gen": r"\blead generation\b|\bmore (?:traffic|leads|sales) (?:to|for) your\b",
    "site_audit": r"\b(?:our|my|a quick) (?:review|audit|analysis|look) (?:of|at) your (?:website|site)\b",
}
_PITCH_RES = {name: re.compile(rx, re.IGNORECASE) for name, rx in PITCH_PATTERNS.items()}
# Subjects that are just the field's own name or a test, typed by a script.
PLACEHOLDER_SUBJECTS = {"subject", "your subject", "test", "no subject", "(no subject)", "title"}
# The forms send how long the visitor had the page open before sending.
# Nobody reads the page and writes a message in under 3 seconds. A bot that
# calls the API directly can send any number, so this only catches lazy ones.
MIN_FILL_MS = 3_000
URL_RE = re.compile(r"https?://|www\.", re.IGNORECASE)
SPAM_THRESHOLD = 2

# How long a message is kept. DynamoDB deletes the item within a few days of
# its expires_at time. juasoh.com/privacy promises this, so change both.
KEEP_DAYS = 365

# --- Limits ------------------------------------------------------------------
# API Gateway's throttle (infra/contact/api.tf) is shared by everyone, so on its
# own it would let one sender fill the inbox. Generous enough for an office
# sharing one address.
CLIENT_LIMIT = 5
CLIENT_WINDOW = 3_600
# SES's starting limit is 200 emails a day; stay well inside it.
EMAIL_LIMIT = 50
EMAIL_WINDOW = 86_400

# boto3 clients are created on first use, not at import time, so tests can
# swap in fakes and cold starts don't pay for clients a route doesn't need.
_clients: dict[str, Any] = {}


def _table():
    if "table" not in _clients:
        import boto3

        _clients["table"] = boto3.resource("dynamodb").Table(os.environ["TABLE_NAME"])
    return _clients["table"]


def _limits():
    if "limits" not in _clients:
        import boto3

        _clients["limits"] = boto3.resource("dynamodb").Table(os.environ["LIMITS_TABLE_NAME"])
    return _clients["limits"]


def _ses():
    if "ses" not in _clients:
        import boto3

        _clients["ses"] = boto3.client("sesv2")
    return _clients["ses"]


def _response(status: int, body: dict[str, Any]) -> dict[str, Any]:
    return {
        "statusCode": status,
        "headers": {"Content-Type": "application/json"},
        "body": json.dumps(body),
    }


def _parse_body(event: dict[str, Any]) -> dict[str, Any] | None:
    raw = event.get("body") or ""
    try:
        if event.get("isBase64Encoded"):
            raw = base64.b64decode(raw).decode("utf-8", errors="replace")
        if len(raw.encode("utf-8")) > MAX_BODY_BYTES:
            return None
        data = json.loads(raw)
    except (ValueError, TypeError, RecursionError):  # not base64, not JSON, or nested absurdly deep
        return None
    return data if isinstance(data, dict) else None


def validate(data: dict[str, Any]) -> tuple[dict[str, str], list[str]]:
    """Return (clean fields, errors). Every field is required and trimmed."""
    clean: dict[str, str] = {}
    errors: list[str] = []
    for field, limit in LIMITS.items():
        value = data.get(field)
        # JSON can carry half of a two-part character, which can't be saved.
        value = value.encode("utf-8", errors="replace").decode("utf-8").strip() if isinstance(value, str) else ""
        if not value:
            errors.append(f"{field} is required")
        elif len(value) > limit:
            errors.append(f"{field} must be at most {limit} characters")
        clean[field] = value
    if clean["user_email"] and not EMAIL_RE.fullmatch(clean["user_email"]):
        errors.append("user_email is not a valid email address")
    # Header injection guard: subject and name go into email headers.
    for field in ("user_name", "subject"):
        if CONTROL_RE.search(clean[field]):
            errors.append(f"{field} must be a single line")
    return clean, errors


def clean_source(value: Any) -> str:
    """Return a safe source label like "linkedin", or "unknown"."""
    if not isinstance(value, str):
        return "unknown"
    slug = SOURCE_RE.sub("", value.strip().lower())[:40]
    return slug or "unknown"


def spam_reasons(clean: dict[str, str], data: dict[str, Any]) -> list[str]:
    """Return why this message looks like spam (empty list = looks fine).

    Only returns reasons once they add up to SPAM_THRESHOLD points.
    """
    reasons: list[str] = []
    points = 0

    text = f"{clean['subject']}\n{clean['message']}"
    # Quote requests from the /web-design form can fairly mention SEO or a
    # redesign of *their* site, so the pitch patterns don't apply to them.
    if not clean["subject"].lower().startswith("website quote:"):
        for name, rx in _PITCH_RES.items():
            if rx.search(text):
                reasons.append(f"pitch:{name}")
                points += 1

    if clean["subject"].strip().lower() in PLACEHOLDER_SUBJECTS:
        reasons.append("placeholder_subject")
        points += 1

    elapsed = data.get("elapsed_ms")
    if isinstance(elapsed, (int, float)) and not isinstance(elapsed, bool) and 0 <= elapsed < MIN_FILL_MS:
        reasons.append("sent_too_fast")
        points += SPAM_THRESHOLD  # on its own, enough

    if len(URL_RE.findall(clean["message"])) > 3:
        reasons.append("many_links")
        points += 1

    return reasons if points >= SPAM_THRESHOLD else []


def _client_key(source_ip: str, window: int) -> str:
    """Who sent this, without storing who. Hashed with the time window, so it
    can't be matched to the same person in another hour."""
    try:
        address = ipaddress.ip_address(source_ip)
        if address.version == 6:  # one home or phone gets a whole /64
            address = ipaddress.ip_network(f"{address}/64", strict=False).network_address
        source_ip = str(address)
    except ValueError:
        pass
    return "client#" + hashlib.sha256(f"{window}|{source_ip}".encode()).hexdigest()


def _within_limit(key: str, limit: int, window_ends: int) -> bool:
    """Count one more use of key. False once it's been used limit times."""
    try:
        _limits().update_item(
            Key={"key": key},
            UpdateExpression="ADD uses :one SET expires_at = :ends",
            ConditionExpression="attribute_not_exists(uses) OR uses < :limit",
            ExpressionAttributeValues={":one": 1, ":ends": window_ends, ":limit": limit},
        )
        return True
    except Exception as err:  # botocore's ClientError; matched by code so tests need no botocore
        code = (getattr(err, "response", None) or {}).get("Error", {}).get("Code")
        if code == "ConditionalCheckFailedException":
            return False
        # A real message matters more than the count: let it through.
        logger.exception(json.dumps({"event": "LIMIT_CHECK_FAILED"}))
        return True


def _client_ok(source_ip: str, now: datetime) -> bool:
    window = int(now.timestamp()) // CLIENT_WINDOW
    return _within_limit(_client_key(source_ip, window), CLIENT_LIMIT, (window + 1) * CLIENT_WINDOW)


def _email_ok(now: datetime) -> bool:
    window = int(now.timestamp()) // EMAIL_WINDOW
    return _within_limit(f"emails#{window}", EMAIL_LIMIT, (window + 1) * EMAIL_WINDOW)


def _send_email(record: dict[str, Any]) -> None:
    body = (
        f"New message from juasoh.com\n\n"
        f"From:    {record['user_name']} <{record['user_email']}>\n"
        f"Subject: {record['subject']}\n"
        f"Came from: {record['source']}\n"
        f"Sent:    {record['created_at']}\n"
        f"ID:      {record['id']}\n\n"
        f"{record['message']}\n"
    )
    _ses().send_email(
        FromEmailAddress=os.environ["FROM_EMAIL"],
        Destination={"ToAddresses": [os.environ["TO_EMAIL"]]},
        # Replying in your mail app goes straight to the visitor.
        ReplyToAddresses=[record["user_email"]],
        Content={
            "Simple": {
                "Subject": {"Data": f"[juasoh.com] {record['subject']}", "Charset": "UTF-8"},
                "Body": {"Text": {"Data": body, "Charset": "UTF-8"}},
            }
        },
    )


def handle_contact(event: dict[str, Any]) -> dict[str, Any]:
    data = _parse_body(event)
    if data is None:
        return _response(400, {"ok": False, "errors": ["Body must be a JSON object under 16 KB"]})

    # Honeypot: the form has a hidden "company" field people never fill in.
    # Bots do. Answer as if it worked, so they don't learn to avoid it.
    if isinstance(data.get("company"), str) and data["company"].strip():
        logger.info(json.dumps({"event": "HONEYPOT_TRIPPED"}))
        return _response(200, {"ok": True})

    clean, errors = validate(data)
    if errors:
        return _response(400, {"ok": False, "errors": errors})

    http = (event.get("requestContext") or {}).get("http") or {}
    now = datetime.now(timezone.utc)
    if not _client_ok(http.get("sourceIp", ""), now):
        logger.warning(json.dumps({"event": "RATE_LIMITED"}))
        return _response(429, {"ok": False, "errors": ["Too many messages. Try again in an hour, or email instead."]})

    record = {
        "id": str(uuid.uuid4()),
        "created_at": now.isoformat(timespec="seconds"),
        "expires_at": int((now + timedelta(days=KEEP_DAYS)).timestamp()),
        **clean,
        "source": clean_source(data.get("source")),
        "source_ip": http.get("sourceIp", ""),
        "user_agent": (http.get("userAgent") or "")[:300],
    }
    reasons = spam_reasons(clean, data)
    # Comma-separated, so the inbox can show it as is; empty means not spam.
    record["spam_reasons"] = ",".join(reasons)

    # 1) Save first: the message is safe even if email fails.
    _table().put_item(Item=record)

    # Likely spam stays in the inbox for a look, but doesn't hit the mailbox.
    # The visitor sees the same success either way, so spammers learn nothing.
    if reasons:
        logger.info(json.dumps({"event": "SPAM_FILTERED", "id": record["id"], "reasons": reasons}))
        return _response(200, {"ok": True, "id": record["id"]})

    if not _email_ok(now):
        logger.warning(json.dumps({"event": "EMAIL_LIMIT_REACHED", "id": record["id"]}))
        return _response(200, {"ok": True, "id": record["id"]})

    # 2) Then email. A failure here is logged for the alarm, not shown to the
    #    visitor: their message is stored and will be seen.
    try:
        _send_email(record)
        emailed = True
    except Exception:  # noqa: BLE001 - any SES error should alarm, not 500
        logger.exception(json.dumps({"event": "EMAIL_SEND_FAILED", "id": record["id"]}))
        emailed = False

    logger.info(json.dumps({"event": "MESSAGE_RECEIVED", "id": record["id"], "emailed": emailed}))
    return _response(200, {"ok": True, "id": record["id"]})


def handler(event: dict[str, Any], context: Any = None) -> dict[str, Any]:
    route = event.get("routeKey", "")
    try:
        if route == "GET /health":
            return _response(200, {"ok": True})
        if route == "POST /contact":
            return handle_contact(event)
        return _response(404, {"ok": False, "errors": ["Not found"]})
    except Exception:  # noqa: BLE001 - never leak a stack trace to the caller
        logger.exception(json.dumps({"event": "UNHANDLED_ERROR", "route": route}))
        return _response(500, {"ok": False, "errors": ["Something went wrong. Please email instead."]})
