"""The private Sites tab on juasoh.com/inbox: my list of subdomains, and how
many people visit each one.

admin.py calls these functions after it has checked the caller is the owner:

  GET    /sites          ->  the list
  POST   /sites          ->  adds or updates up to 50 sites
  DELETE /sites/{host}   ->  removes one from the list (not the site itself)
  GET    /traffic        ->  Google Analytics numbers, split by hostname

and, once an hour, publish_stats(), which copies the visitor totals I've agreed
to make public into their own table. The public API (status.py) reads only that
table, so it can't reach the list or any other number.

The list lives in DynamoDB, never in this repository, because the repository
is public and some of the sites aren't meant to be found.

Every site sends its page views to one Google Analytics property, and Google
records the hostname with each one, so a single report covers them all.

Reading Google Analytics needs a Google sign-in. There's no key file: the
Lambda proves which AWS role it's running as, and Google swaps that proof for a
one-hour, read-only token (Workload Identity Federation). See
docs/subdomain-analytics.md for the one-time setup.
"""

from __future__ import annotations

import json
import os
import re
import time
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone
from typing import Any

DOMAIN = "juasoh.com"
HOST_RE = re.compile(r"^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)*juasoh\.com$")
DECISIONS = ("undecided", "show", "private")
MAX_NAME = 80
MAX_NOTE = 300
MAX_SITES = 50

# Sites this public repository already links to. Any other site's numbers are
# published only when I tick "Show visitor numbers publicly" on the Sites tab.
ALWAYS_PUBLIC = frozenset({DOMAIN, f"igbo.{DOMAIN}", f"nursing.{DOMAIN}"})
# Below this, a total could point to one person, so it isn't published.
MIN_PUBLIC_VISITORS = 10

# Google updates standard reports every few hours; don't ask on every click.
TRAFFIC_CACHE_SECONDS = 15 * 60
DAYS = 28
TOP = 5
HTTP_TIMEOUT = 5  # seconds, for each of the three calls to Google

GA_SCOPE = "https://www.googleapis.com/auth/analytics.readonly"
CLOUD_SCOPE = "https://www.googleapis.com/auth/cloud-platform"

_clients: dict[str, Any] = {}
_traffic_cache: dict[str, Any] = {}

Result = tuple[int, dict[str, Any]]


def _table():
    if "table" not in _clients:
        import boto3

        _clients["table"] = boto3.resource("dynamodb").Table(os.environ["SITES_TABLE_NAME"])
    return _clients["table"]


def _public_table():
    if "public" not in _clients:
        import boto3

        _clients["public"] = boto3.resource("dynamodb").Table(os.environ["PUBLIC_STATS_TABLE_NAME"])
    return _clients["public"]


# --- The list ---------------------------------------------------------------


def _scan(table) -> list[dict[str, Any]]:
    items: list[dict[str, Any]] = []
    kwargs: dict[str, Any] = {}
    while True:
        page = table.scan(**kwargs)
        items.extend(page.get("Items", []))
        if "LastEvaluatedKey" not in page:
            return items
        kwargs["ExclusiveStartKey"] = page["LastEvaluatedKey"]


def list_sites() -> Result:
    sites = [
        {**{k: str(i.get(k, "")) for k in ("host", "name", "note", "decision")}, "public_stats": _is_public(i)}
        for i in _scan(_table())
    ]
    sites.sort(key=lambda s: s["host"])
    return 200, {"ok": True, "sites": sites}


def _is_public(site: dict[str, Any]) -> bool:
    return site.get("host") in ALWAYS_PUBLIC or site.get("public_stats") is True


def _clean(raw: Any) -> dict[str, Any] | None:
    """One valid site, or None."""
    if not isinstance(raw, dict):
        return None
    values = {k: raw.get(k, "") for k in ("host", "name", "note")}
    if not all(isinstance(v, str) for v in values.values()):
        return None
    site: dict[str, Any] = {k: v.strip() for k, v in values.items()}
    site["host"] = site["host"].lower()
    site["decision"] = raw.get("decision", "undecided")
    site["public_stats"] = raw.get("public_stats", False)
    if not isinstance(site["public_stats"], bool):
        return None
    if site["decision"] not in DECISIONS or not HOST_RE.match(site["host"]) or len(site["host"]) > 253:
        return None
    if len(site["name"]) > MAX_NAME or len(site["note"]) > MAX_NOTE:
        return None
    return site


def save_sites(body: str | None) -> Result:
    try:
        raw = json.loads(body or "")["sites"]
    except (ValueError, KeyError, TypeError):
        return 400, {"ok": False, "errors": ["Expected a list of sites"]}
    if not isinstance(raw, list) or not 1 <= len(raw) <= MAX_SITES:
        return 400, {"ok": False, "errors": [f"Send between 1 and {MAX_SITES} sites"]}
    # Check them all before saving any, so a typo never leaves half a list.
    sites = [_clean(r) for r in raw]
    bad = [n + 1 for n, s in enumerate(sites) if s is None]
    if bad:
        return 400, {"ok": False, "errors": [f"Entry {n} isn't a valid {DOMAIN} address" for n in bad]}
    for site in sites:
        _table().put_item(Item=site)
        if not _is_public(site):
            # Unticking takes effect now, not at the next hourly run.
            _public_table().delete_item(Key={"host": site["host"]})
    return 200, {"ok": True}


def delete_site(host: str) -> Result:
    host = host.lower()
    if not HOST_RE.match(host):
        return 400, {"ok": False, "errors": ["Invalid address"]}
    _table().delete_item(Key={"host": host})
    if host not in ALWAYS_PUBLIC:
        _public_table().delete_item(Key={"host": host})
    return 200, {"ok": True}


# --- Signing in to Google without a key --------------------------------------


def _post(url: str, payload: dict[str, Any], token: str | None = None) -> dict[str, Any]:
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    # Every caller passes a fixed https://*.googleapis.com address.
    request = urllib.request.Request(url, json.dumps(payload).encode(), headers)
    with urllib.request.urlopen(request, timeout=HTTP_TIMEOUT) as response:  # noqa: S310
        return json.loads(response.read())


def _aws_proof(provider: str) -> str:
    """A signed "who am I?" request to AWS. Google sends it on to AWS itself
    and reads the answer, so it learns this Lambda's role and never sees a
    credential. The extra signed header ties the proof to our Google project."""
    import boto3
    from botocore.auth import SigV4Auth
    from botocore.awsrequest import AWSRequest

    request = AWSRequest(
        method="POST",
        url="https://sts.amazonaws.com/?Action=GetCallerIdentity&Version=2011-06-15",
        headers={"Host": "sts.amazonaws.com", "x-goog-cloud-target-resource": f"//iam.googleapis.com/{provider}"},
    )
    SigV4Auth(boto3.Session().get_credentials(), "sts", "us-east-1").add_auth(request)
    return urllib.parse.quote(
        json.dumps(
            {
                "url": request.url,
                "method": request.method,
                "headers": [{"key": k, "value": v} for k, v in request.headers.items()],
            }
        )
    )


def _google_token(provider: str, service_account: str) -> str:
    federated = _post(
        "https://sts.googleapis.com/v1/token",
        {
            "audience": f"//iam.googleapis.com/{provider}",
            "grantType": "urn:ietf:params:oauth:grant-type:token-exchange",
            "requestedTokenType": "urn:ietf:params:oauth:token-type:access_token",
            "scope": CLOUD_SCOPE,
            "subjectTokenType": "urn:ietf:params:aws:token-type:aws4_request",
            "subjectToken": _aws_proof(provider),
        },
    )["access_token"]
    return _post(
        "https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/"
        f"{urllib.parse.quote(service_account)}:generateAccessToken",
        {"scope": [GA_SCOPE]},
        federated,
    )["accessToken"]


# --- The numbers --------------------------------------------------------------


def _site(host: str) -> str | None:
    """The site a hostname counts towards, or None for one that isn't ours
    (translation proxies and copies of a page also send page views)."""
    host = host.lower()
    if host == f"www.{DOMAIN}":
        return DOMAIN
    return host if HOST_RE.match(host) else None


def _requests() -> list[dict[str, Any]]:
    recent = {"startDate": f"{DAYS - 1}daysAgo", "endDate": "today", "name": "recent"}
    previous = {"startDate": f"{DAYS * 2 - 1}daysAgo", "endDate": f"{DAYS}daysAgo", "name": "previous"}

    def report(dimensions: list[str], metrics: list[str], ranges: list[dict[str, str]]) -> dict[str, Any]:
        return {
            "dimensions": [{"name": d} for d in dimensions],
            "metrics": [{"name": m} for m in metrics],
            "dateRanges": ranges,
            "orderBys": [{"metric": {"metricName": metrics[0]}, "desc": True}],
            "limit": 5000,
        }

    return [
        report(["hostName"], ["screenPageViews", "activeUsers", "sessions", "engagedSessions"], [recent, previous]),
        report(["hostName", "date"], ["screenPageViews"], [recent]),
        report(["hostName", "pagePath"], ["screenPageViews"], [recent]),
        report(["hostName", "sessionSource"], ["sessions"], [recent]),
    ]


def _rows(report: dict[str, Any]):
    for row in report.get("rows", []):
        yield [d["value"] for d in row["dimensionValues"]], [int(m["value"]) for m in row["metricValues"]]


def _summarise(reports: list[dict[str, Any]], today: datetime) -> dict[str, dict[str, Any]]:
    days = [(today - timedelta(days=DAYS - 1 - n)).strftime("%Y%m%d") for n in range(DAYS)]
    sites: dict[str, dict[str, Any]] = {}

    def entry(host: str) -> dict[str, Any] | None:
        key = _site(host)
        if key is None:
            return None
        return sites.setdefault(
            key,
            {
                "views": 0, "visitors": 0, "visits": 0, "engaged_visits": 0,
                "previous_views": 0, "previous_visitors": 0, "previous_visits": 0, "previous_engaged_visits": 0,
                "daily_views": [0] * DAYS, "pages": {}, "sources": {},
            },
        )  # fmt: skip

    totals, daily, pages, sources = reports
    for (host, period), (views, visitors, visits, engaged) in _rows(totals):
        if site := entry(host):
            prefix = "previous_" if period == "previous" else ""
            site[f"{prefix}views"] += views
            site[f"{prefix}visitors"] += visitors
            site[f"{prefix}visits"] += visits
            site[f"{prefix}engaged_visits"] += engaged
    for (host, day), (views,) in _rows(daily):
        if (site := entry(host)) and day in days:
            site["daily_views"][days.index(day)] += views
    for name, report in (("pages", pages), ("sources", sources)):
        for (host, label), (count,) in _rows(report):
            if site := entry(host):
                site[name][label] = site[name].get(label, 0) + count
    for site in sites.values():
        for name in ("pages", "sources"):
            top = sorted(site[name].items(), key=lambda kv: (-kv[1], kv[0]))[:TOP]
            site[name] = [{"label": label, "count": count} for label, count in top]
    return sites


def get_traffic(now: datetime | None = None) -> Result:
    now = now or datetime.now(timezone.utc)
    property_id = os.environ.get("GA_PROPERTY_ID", "")
    provider = os.environ.get("GCP_WIF_PROVIDER", "")
    service_account = os.environ.get("GA_SERVICE_ACCOUNT", "")
    if not (property_id and provider and service_account):
        return 200, {"ok": True, "connected": False, "days": DAYS, "sites": {}}

    cached = _traffic_cache.get("body")
    if cached and time.time() - _traffic_cache["at"] < TRAFFIC_CACHE_SECONDS:
        return 200, cached

    data = _post(
        f"https://analyticsdata.googleapis.com/v1beta/properties/{property_id}:batchRunReports",
        {"requests": _requests()},
        _google_token(provider, service_account),
    )
    body = {
        "ok": True,
        "connected": True,
        "days": DAYS,
        "generated_at": now.isoformat(timespec="seconds"),
        "sites": _summarise(data["reports"], _property_today(data["reports"], now)),
    }
    _traffic_cache.update(body=body, at=time.time())
    return 200, body


def _property_today(reports: list[dict[str, Any]], now: datetime) -> datetime:
    """Today in the property's own time zone, which is how Google splits days."""
    from zoneinfo import ZoneInfo

    name = (reports[0].get("metadata") or {}).get("timeZone")
    try:
        return now.astimezone(ZoneInfo(name)) if name else now
    except (KeyError, ValueError, OSError):  # unknown zone: UTC is at most a day out
        return now


# --- The public totals --------------------------------------------------------


def publish_stats(now: datetime | None = None) -> int:
    """Copies each public site's totals to the public table, and removes any
    site that's no longer public. Returns how many are published."""
    now = now or datetime.now(timezone.utc)
    _, traffic = get_traffic(now)
    if not traffic["connected"]:
        return 0
    public = ALWAYS_PUBLIC | {s["host"] for s in _scan(_table()) if _is_public(s)}
    published = set()
    for host in public:
        site = traffic["sites"].get(host)
        if not site or site["visitors"] < MIN_PUBLIC_VISITORS:
            continue
        _public_table().put_item(
            Item={
                "host": host,
                "visitors": site["visitors"],
                "visits": site["visits"],
                "days": DAYS,
                "updated_at": now.isoformat(timespec="seconds"),
            }
        )
        published.add(host)
    for old in _scan(_public_table()):
        if old["host"] not in published:
            _public_table().delete_item(Key={"host": old["host"]})
    return len(published)
