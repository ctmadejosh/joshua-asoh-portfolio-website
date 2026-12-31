import { useEffect, useState, type RefObject } from "react";
import { STATS_API_URL } from "@/data/site";

/** One site's public visitor totals. Google's totals only: nothing about any one person. */
export type SiteStats = { host: string; visitors: number; visits: number; days: number; updated_at: string };

// One request per visit, however many places show a number.
let request: Promise<SiteStats[]> | null = null;
const load = () =>
  (request ??= fetch(STATS_API_URL)
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error("stats unavailable"))))
    .then((data: { sites: SiteStats[] }) => data.sites)
    .catch(() => []));

/**
 * The totals for a site, asked for once `near` is almost on screen, so they
 * never slow the first view of a page. It's null while loading, when the service is down, or
 * when the site has too few visitors to publish (see services/contact/sites.py).
 */
export function useSiteStats(host: string | undefined, near: RefObject<Element>): SiteStats | null {
  const [stats, setStats] = useState<SiteStats | null>(null);
  useEffect(() => {
    if (!host || !near.current || !("IntersectionObserver" in window)) return;
    let current = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        void load().then((sites) => current && setStats(sites.find((s) => s.host === host) ?? null));
      },
      { rootMargin: "300px" }
    );
    observer.observe(near.current);
    return () => {
      current = false;
      observer.disconnect();
    };
  }, [host, near]);
  return stats;
}
