import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Mail, Send } from "lucide-react";
import { CONTACT_API_URL, EMAIL } from "@/data/site";
import { packages } from "@/data/webDesign";
import { trackEvent } from "@/lib/analytics";
import { captureAttribution } from "@/lib/attribution";

/**
 * "Get a quote" form for the /web-design page. It posts to the same contact
 * API as ContactForm (name, email, subject, message), folding the extra
 * questions into the message, and falls back to the visitor's email app if
 * the API can't be reached. `company` is the shared honeypot.
 */

const fieldClass =
  "mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-foreground placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const labelClass = "block text-[0.95rem] font-semibold";

const TIMEOUT_MS = 10_000;

const QuoteForm: React.FC = () => {
  const form = useRef<HTMLFormElement>(null);
  // When the form appeared. The API treats a message sent within a few
  // seconds of that as a bot (people need longer than that to type).
  const shownAt = useRef(0);
  useEffect(() => {
    shownAt.current = Date.now();
  }, []);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "invalid" | "failed">("idle");
  const [fallback, setFallback] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.current) return;
    const data = new FormData(form.current);
    const get = (k: string) => String(data.get(k) ?? "").trim();

    const business = get("business");
    const subject = `Website quote: ${business || get("user_name")}`.slice(0, 150);
    const message = [
      `Business: ${business}`,
      `Current website: ${get("current_site") || "none"}`,
      `Package: ${get("package") || "not sure"}`,
      `Timeline: ${get("timeline") || "not given"}`,
      "",
      get("needs"),
    ].join("\n").slice(0, 5000);
    const user_name = get("user_name");
    const user_email = get("user_email");

    setStatus("sending");
    setErrors([]);
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);
    const fail = (reason: string) => {
      setFallback(
        `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`${message}\n\n— ${user_name} (${user_email})`)}`
      );
      setStatus("failed");
      trackEvent("quote_submit", { result: reason });
    };

    try {
      const res = await fetch(CONTACT_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_name, user_email, subject, message, company: get("company"), source: captureAttribution().source, elapsed_ms: Date.now() - shownAt.current }),
        signal: controller.signal,
      });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; errors?: string[] };
      if (res.ok && body.ok) {
        setStatus("sent");
        trackEvent("quote_submit", { result: "sent", source: captureAttribution().source });
      } else if (res.status === 400 && body.errors?.length) {
        setErrors(body.errors);
        setStatus("invalid");
        trackEvent("quote_submit", { result: "invalid" });
      } else {
        fail(`http_${res.status}`);
      }
    } catch {
      fail("unreachable");
    } finally {
      window.clearTimeout(timer);
    }
  };

  if (status === "sent") {
    return (
      <div role="status" className="py-10">
        <p className="font-display text-3xl font-semibold tracking-tight">Thanks, I've got it.</p>
        <p className="mt-2 text-muted-foreground">I'll reply within a business day to set up a short call.</p>
      </div>
    );
  }

  return (
    <form ref={form} onSubmit={send} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className={labelClass}>
          Your name
          <input name="user_name" required maxLength={100} autoComplete="name" className={fieldClass} />
        </label>
        <label className={labelClass}>
          Email
          <input name="user_email" type="email" required maxLength={254} autoComplete="email" className={fieldClass} />
        </label>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className={labelClass}>
          Business name
          <input name="business" required maxLength={100} autoComplete="organization" className={fieldClass} />
        </label>
        <label className={labelClass}>
          Current website <span className="font-normal text-muted-foreground">(if any)</span>
          <input name="current_site" maxLength={200} inputMode="url" className={fieldClass} />
        </label>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className={labelClass}>
          Package
          <select name="package" className={fieldClass} defaultValue="">
            <option value="">Not sure yet</option>
            {packages.map((p) => (
              <option key={p.name}>{p.name}</option>
            ))}
          </select>
        </label>
        <label className={labelClass}>
          When do you need it?
          <select name="timeline" className={fieldClass} defaultValue="">
            <option value="">No rush</option>
            <option>Within a month</option>
            <option>1–3 months</option>
            <option>Just exploring</option>
          </select>
        </label>
      </div>
      <label className={labelClass}>
        What should the site do?
        <textarea
          name="needs"
          required
          maxLength={4000}
          rows={5}
          placeholder="For example: show our services, take job applications, let staff sign in."
          className={`${fieldClass} resize-y`}
        />
      </label>
      {/* Honeypot, hidden from people and assistive tech. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Company
          <input name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {status === "invalid" && errors.length > 0 && (
        <div role="alert" className="rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm">
          <p className="font-medium">Please check the form:</p>
          <ul className="mt-1 list-disc pl-5 text-muted-foreground">
            {errors.map((err) => (
              <li key={err}>{err.replace("user_name", "Your name").replace("user_email", "Email").replace(/^message/, "What should the site do")}</li>
            ))}
          </ul>
        </div>
      )}

      {status === "failed" && fallback && (
        <div role="alert" className="rounded-lg border border-border bg-muted/60 p-4">
          <p className="font-medium">The form didn't send from the site.</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Your answers are filled in and ready to send from your email app, or write to{" "}
            <a href={`mailto:${EMAIL}`} className="text-link">
              {EMAIL}
            </a>
            .
          </p>
          <a href={fallback} className="btn-secondary mt-3 h-10 text-sm">
            <Mail aria-hidden="true" className="h-4 w-4" />
            Open in my email app
          </a>
        </div>
      )}

      <button type="submit" disabled={status === "sending"} className="btn-primary w-full disabled:opacity-60">
        <Send aria-hidden="true" className="h-4 w-4" />
        {status === "sending" ? "Sending" : "Request a quote"}
      </button>
      <p className="text-sm text-muted-foreground">
        I use this to reply to you.{" "}
        <Link to="/privacy" className="text-link">
          How your details are kept
        </Link>
      </p>
    </form>
  );
};

export default QuoteForm;
