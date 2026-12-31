import { useCallback, useEffect, useState } from "react";
import { ArrowUpRight, Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { adminFetch, SignedOutError } from "@/lib/adminApi";

/**
 * Every juasoh.com subdomain, with its visitors, for the site owner only.
 *
 * The list comes from the private API. No subdomain may be written in this
 * file: the repository and the JavaScript bundle are both public, so a name
 * here would give away a site that isn't meant to be found.
 */

const DECISIONS = {
  undecided: "Undecided",
  show: "Show on juasoh.com",
  private: "Keep off juasoh.com",
} as const;
type Decision = keyof typeof DECISIONS;

type Site = { host: string; name: string; note: string; decision: Decision; public_stats: boolean };
type Count = { label: string; count: number };
type SiteTraffic = {
  views: number;
  visitors: number;
  visits: number;
  engaged_visits: number;
  previous_views: number;
  previous_visitors: number;
  daily_views: number[];
  pages: Count[];
  sources: Count[];
};
type Traffic =
  | { connected: false; days: number }
  | { connected: true; days: number; generated_at: string; sites: Record<string, SiteTraffic> };

const fieldClass =
  "w-full rounded-lg border border-border-strong bg-background px-3 py-2 text-foreground placeholder:text-subtle";
const smallButton = "btn-secondary h-10 px-4 text-sm";

const plural = (n: number, word: string) => `${n.toLocaleString()} ${word}${n === 1 ? "" : "s"}`;

/** "https://Demo.juasoh.com/page" -> "demo.juasoh.com", so a pasted link works too. */
const toHost = (text: string) =>
  text.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/[/?#].*$/, "");

/** One site per line: address | name | note. */
const parseLines = (text: string) =>
  text
    .split("\n")
    .filter((line) => line.trim())
    .map((line) => {
      const [host = "", name = "", ...note] = line.split("|").map((part) => part.trim());
      return { host: toHost(host), name, note: note.join(" | ") };
    });

const change = (now: number, before: number, days: number) => {
  if (before === 0) return now === 0 ? "No visits yet" : `None in the ${days} days before`;
  const pct = Math.round(((now - before) / before) * 100);
  if (pct === 0) return `Same as the ${days} days before`;
  return `${pct > 0 ? "Up" : "Down"} ${Math.abs(pct)}% on the ${days} days before`;
};

/** The most visits that should end with someone leaving straight away. */
const BOUNCE_GOAL = 30;

/** Google's bounce rate: visits under 10 seconds, with one page and no key event. */
const BounceRate = ({ traffic }: { traffic: SiteTraffic }) => {
  if (!traffic.visits) return null;
  const rate = Math.round(100 * (1 - traffic.engaged_visits / traffic.visits));
  const met = rate < BOUNCE_GOAL;
  return (
    <p className="mt-3 text-sm">
      <span className={met ? "font-semibold text-emerald-700 dark:text-emerald-400" : "font-semibold text-destructive"}>
        {rate}% left straight away
      </span>{" "}
      <span className="text-subtle">
        ({met ? "meets" : "misses"} the goal of under {BOUNCE_GOAL}%
        {traffic.visits < 30 && `, but it's only ${plural(traffic.visits, "visit")}, so it can swing a lot`})
      </span>
    </p>
  );
};

/** Views per day: one series, one hue, on this site's own scale (the peak is labelled). */
const DailyBars = ({ traffic, end, label }: { traffic: SiteTraffic; end: string; label: string }) => {
  const max = Math.max(...traffic.daily_views, 1);
  const day = (index: number) => {
    const d = new Date(end);
    d.setDate(d.getDate() - (traffic.daily_views.length - 1 - index));
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  };
  const last = traffic.daily_views.length - 1;
  return (
    <figure className="mt-5">
      <figcaption className="mb-2 text-sm text-subtle">Page views per day</figcaption>
      <div className="flex h-14 items-end gap-0.5 border-b border-border" role="img" aria-label={`${label}: page views per day, up to ${max}`}>
        {traffic.daily_views.map((views, i) => (
          <div key={i} className="group relative flex h-full flex-1 items-end">
            <div
              className="w-full rounded-t bg-primary/70 transition-colors group-hover:bg-primary"
              style={{ height: views ? `${Math.max(6, (views / max) * 100)}%` : 0 }}
            />
            <span
              className={`pointer-events-none absolute bottom-full z-10 mb-1 hidden whitespace-nowrap rounded-md border border-border bg-card px-2 py-1 text-xs shadow-sm group-hover:block ${
                i > last / 2 ? "right-0" : "left-0"
              }`}
            >
              {day(i)}: {plural(views, "view")}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-xs text-subtle" aria-hidden="true">
        <span>{day(0)}</span>
        <span>busiest day: {max === 1 && traffic.views === 0 ? 0 : max}</span>
        <span>{day(last)}</span>
      </div>
    </figure>
  );
};

const TopList = ({ title, unit, rows }: { title: string; unit: string; rows: Count[] }) => (
  <div>
    <h4 className="mb-2 text-sm font-medium">{title}</h4>
    {rows.length === 0 ? (
      <p className="text-sm text-subtle">Nothing yet.</p>
    ) : (
      <ol className="space-y-1 text-sm">
        {rows.map((row) => (
          <li key={row.label} className="flex justify-between gap-4">
            <span className="min-w-0 break-all text-muted-foreground">{row.label}</span>
            <span className="shrink-0 tabular-nums">{plural(row.count, unit)}</span>
          </li>
        ))}
      </ol>
    )}
  </div>
);

const TrafficBlock = ({ site, traffic }: { site: Site; traffic: Traffic | null }) => {
  if (!traffic?.connected) return null;
  const data = traffic.sites[site.host];
  if (!data) {
    return (
      <p className="mt-4 text-sm text-subtle">
        No visits recorded in the last {traffic.days} days. If people do use it, it probably doesn't have the
        analytics tag yet.
      </p>
    );
  }
  return (
    <>
      <dl className="mt-4 grid grid-cols-2 gap-4">
        <div>
          <dt className="text-sm text-subtle">Visitors</dt>
          <dd className="text-2xl font-semibold tabular-nums tracking-tight">{data.visitors.toLocaleString()}</dd>
        </div>
        <div>
          <dt className="text-sm text-subtle">Page views</dt>
          <dd className="text-2xl font-semibold tabular-nums tracking-tight">{data.views.toLocaleString()}</dd>
        </div>
      </dl>
      <p className="mt-1 text-sm text-subtle">
        Visitors: {change(data.visitors, data.previous_visitors, traffic.days).replace(/^[A-Z]/, (c) => c.toLowerCase())}
      </p>
      <BounceRate traffic={data} />
      <DailyBars traffic={data} end={traffic.generated_at} label={site.name || site.host} />
      <details className="mt-4">
        <summary className="cursor-pointer text-sm font-medium">Top pages and where visitors came from</summary>
        <div className="mt-3 grid gap-5 sm:grid-cols-2">
          <TopList title="Top pages" unit="view" rows={data.pages} />
          <TopList title="Came from" unit="visit" rows={data.sources} />
        </div>
      </details>
    </>
  );
};

const SitesPanel = ({ onSignedOut }: { onSignedOut: (note: string) => void }) => {
  const [sites, setSites] = useState<Site[] | null>(null);
  const [traffic, setTraffic] = useState<Traffic | null>(null);
  const [trafficFailed, setTrafficFailed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [adding, setAdding] = useState("");

  const load = useCallback(async () => {
    setError(null);
    setSites(null);
    setTraffic(null);
    setTrafficFailed(false);
    // The numbers are slower and can fail on their own; the list shows either way.
    adminFetch("/traffic")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error())))
      .then((data: Traffic) => setTraffic(data))
      .catch((err) => {
        if (!(err instanceof SignedOutError)) setTrafficFailed(true);
      });
    try {
      const response = await adminFetch("/sites");
      if (!response.ok) throw new Error();
      setSites(((await response.json()) as { sites: Site[] }).sites);
    } catch (err) {
      if (err instanceof SignedOutError) onSignedOut(err.message);
      else setError("Couldn't load your sites. Try again in a moment.");
    }
  }, [onSignedOut]);

  useEffect(() => {
    void load();
  }, [load]);

  /** Saves to the API first, then updates the page, so the page never shows an unsaved change. */
  const save = async (changed: Site[]): Promise<boolean> => {
    setSaving(true);
    setSaveError(null);
    try {
      const response = await adminFetch("/sites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sites: changed }),
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as { errors?: string[] } | null;
        setSaveError(body?.errors?.join(". ") || "Couldn't save that. Try again.");
        return false;
      }
      setSites((current) => {
        const byHost = new Map((current ?? []).map((s) => [s.host, s]));
        changed.forEach((s) => byHost.set(s.host, s));
        return [...byHost.values()].sort((a, b) => a.host.localeCompare(b.host));
      });
      return true;
    } catch (err) {
      if (err instanceof SignedOutError) onSignedOut(err.message);
      else setSaveError("Couldn't save that. Check your connection and try again.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const remove = async (site: Site) => {
    if (!window.confirm(`Take ${site.host} off this list? The site itself stays online.`)) return;
    setSaveError(null);
    try {
      const response = await adminFetch(`/sites/${encodeURIComponent(site.host)}`, { method: "DELETE" });
      if (!response.ok) throw new Error();
      setSites((current) => current?.filter((s) => s.host !== site.host) ?? current);
    } catch (err) {
      if (err instanceof SignedOutError) onSignedOut(err.message);
      else setSaveError(`Couldn't remove ${site.host}. Try again.`);
    }
  };

  const addLines = async (event: React.FormEvent) => {
    event.preventDefault();
    // Pasting a site that's already listed updates its name and note but keeps your decision.
    const entries = parseLines(adding).map((entry) => {
      const listed = sites?.find((s) => s.host === entry.host);
      return { ...entry, decision: listed?.decision ?? ("undecided" as const), public_stats: listed?.public_stats ?? false };
    });
    if (entries.length && (await save(entries))) setAdding("");
  };

  const saveEdit = async (event: React.FormEvent<HTMLFormElement>, site: Site) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const edited = { ...site, name: String(form.get("name")).trim(), note: String(form.get("note")).trim() };
    if (await save([edited])) setEditing(null);
  };

  if (error) {
    return (
      <div className="surface-card max-w-md px-6 py-6">
        <p className="mb-4 text-muted-foreground">{error}</p>
        <button type="button" className="btn-secondary" onClick={() => void load()}>
          <RefreshCw aria-hidden="true" className="h-4 w-4" />
          Try again
        </button>
      </div>
    );
  }
  if (!sites) {
    return (
      <p className="text-muted-foreground" role="status">
        Loading sites…
      </p>
    );
  }

  const listed = new Set(sites.map((s) => s.host));
  const unlisted = traffic?.connected ? Object.keys(traffic.sites).filter((host) => !listed.has(host)).sort() : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-medium">{plural(sites.length, "site")}</p>
          <p className="text-sm text-subtle">
            Only you can see this list.
            {traffic?.connected && ` Visitor numbers cover the last ${traffic.days} days, from Google Analytics.`}
          </p>
        </div>
        <button type="button" className={smallButton} onClick={() => void load()}>
          <RefreshCw aria-hidden="true" className="h-4 w-4" />
          Refresh
        </button>
      </div>

      {traffic?.connected === false && (
        <div className="surface-card px-6 py-5">
          <h2 className="font-semibold">Connect Google Analytics</h2>
          <p className="mt-2 text-muted-foreground">
            Visitor numbers appear on each site once this page is allowed to read your Google Analytics. It's a
            one-time setup, described in <code>docs/subdomain-analytics.md</code>.
          </p>
        </div>
      )}
      {trafficFailed && (
        <p role="alert" className="surface-card px-6 py-4 text-muted-foreground">
          Google Analytics didn't answer, so visitor numbers are missing. Refresh to try again.
        </p>
      )}
      {saveError && (
        <p role="alert" className="surface-card border-destructive px-6 py-4 text-destructive">
          {saveError}
        </p>
      )}

      {unlisted.length > 0 && (
        <div className="surface-card px-6 py-5">
          <h2 className="font-semibold">Getting visits, but not on your list</h2>
          <ul className="mt-3 flex flex-wrap gap-3">
            {unlisted.map((host) => (
              <li key={host}>
                <button
                  type="button"
                  className={smallButton}
                  disabled={saving}
                  onClick={() => void save([{ host, name: "", note: "", decision: "undecided", public_stats: false }])}
                >
                  <Plus aria-hidden="true" className="h-4 w-4" />
                  Add {host}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <ul className="grid gap-4 lg:grid-cols-2">
        {sites.map((site) => (
          <li key={site.host} className="surface-card min-w-0 px-6 py-5">
            <h2 className="text-lg font-semibold tracking-tight">{site.name || site.host}</h2>
            <a
              href={`https://${site.host}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-link inline-flex items-center gap-1 break-all text-sm"
            >
              {site.host}
              <span className="sr-only"> (opens in a new tab)</span>
              <ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0" />
            </a>

            {editing === site.host ? (
              <form className="mt-4 space-y-3" onSubmit={(e) => void saveEdit(e, site)}>
                <label className="block text-sm font-medium">
                  Name
                  <input name="name" defaultValue={site.name} maxLength={80} className={`${fieldClass} mt-1`} />
                </label>
                <label className="block text-sm font-medium">
                  Note
                  <textarea name="note" defaultValue={site.note} maxLength={300} rows={2} className={`${fieldClass} mt-1`} />
                </label>
                <div className="flex gap-3">
                  <button type="submit" className="btn-primary h-10 px-4 text-sm" disabled={saving}>
                    Save
                  </button>
                  <button type="button" className={smallButton} onClick={() => setEditing(null)}>
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              site.note && <p className="mt-3 break-words text-muted-foreground">{site.note}</p>
            )}

            <TrafficBlock site={site} traffic={traffic} />

            <div className="mt-5 flex flex-wrap items-end gap-3 border-t border-border pt-4">
              <label className="text-sm">
                <span className="sr-only">Decision for {site.host}</span>
                <select
                  value={site.decision}
                  disabled={saving}
                  onChange={(e) => void save([{ ...site, decision: e.target.value as Decision }])}
                  className="h-10 rounded-lg border border-border-strong bg-background px-3"
                >
                  {Object.entries(DECISIONS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex h-10 items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={site.public_stats}
                  disabled={saving}
                  onChange={(e) => void save([{ ...site, public_stats: e.target.checked }])}
                  className="h-4 w-4 accent-primary"
                />
                Show visitor numbers publicly
              </label>
              <button
                type="button"
                className={smallButton}
                aria-label={`Edit ${site.host}`}
                onClick={() => setEditing(site.host)}
              >
                <Pencil aria-hidden="true" className="h-4 w-4" />
                Edit
              </button>
              <button
                type="button"
                className={`${smallButton} hover:border-destructive hover:text-destructive`}
                aria-label={`Remove ${site.host} from the list`}
                onClick={() => void remove(site)}
              >
                <Trash2 aria-hidden="true" className="h-4 w-4" />
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>
      {sites.length > 0 && (
        <p className="text-sm text-subtle">
          "Show on juasoh.com" is a note to yourself. Nothing appears on the public site until it's added there. "Show
          visitor numbers publicly" is real: within an hour, anyone who knows the address can look up its 28-day total,
          once it has 10 visitors. It never lists the address anywhere. The main site, the Igbo app and the nursing game
          are always public.
        </p>
      )}

      <form className="surface-card px-6 py-5" onSubmit={(e) => void addLines(e)}>
        <h2 className="font-semibold">Add sites</h2>
        <label className="mt-2 block text-sm text-muted-foreground">
          One per line: address | name | note
          <textarea
            value={adding}
            onChange={(e) => setAdding(e.target.value)}
            rows={3}
            placeholder="example.juasoh.com | Example | What it's for"
            className={`${fieldClass} mt-2 text-sm`}
          />
        </label>
        <button type="submit" className="btn-primary mt-3 h-10 px-4 text-sm" disabled={saving || !adding.trim()}>
          <Plus aria-hidden="true" className="h-4 w-4" />
          {saving ? "Saving…" : "Add to the list"}
        </button>
      </form>
    </div>
  );
};

export default SitesPanel;
