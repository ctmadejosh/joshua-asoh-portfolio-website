/**
 * The New Year moment: which year is being counted down to (or has just
 * begun), and whether this visitor has already seen the full-page opening.
 *
 * The window here, Dec 26 to Jan 3 in the visitor's own time zone, is repeated
 * in the inline script in index.html, which darkens the page before first
 * paint so the site doesn't flash before the opening. Change both together.
 */
export type NewYear = { year: number; phase: "before" | "after" };

export function newYearAt(now: Date): NewYear | null {
  const month = now.getMonth();
  const day = now.getDate();
  if (month === 11 && day >= 26) return { year: now.getFullYear() + 1, phase: "before" };
  if (month === 0 && day <= 3) return { year: now.getFullYear(), phase: "after" };
  return null;
}

/** For ?season=new-year at any other time of year: the next one. */
export const nextNewYear = (now: Date): NewYear => newYearAt(now) ?? { year: now.getFullYear() + 1, phase: "before" };

/** Milliseconds until `year` starts where the visitor is. */
export const msUntil = (year: number, now: Date) => new Date(year, 0, 1).getTime() - now.getTime();

export function countdownParts(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return { days: Math.floor(s / 86400), hours: Math.floor(s / 3600) % 24, minutes: Math.floor(s / 60) % 60, seconds: s % 60 };
}

/**
 * The opening plays once before midnight and once after. "off" means never
 * play it by itself; the browser tests set that so it doesn't cover the page.
 */
export const OPENING_KEY = "juasoh:opening";
const openingId = ({ year, phase }: NewYear) => `${year}-${phase}`;

export function openingSeen(moment: NewYear) {
  try {
    const saved = localStorage.getItem(OPENING_KEY);
    return saved === "off" || saved === openingId(moment);
  } catch {
    // Can't remember that it played, so don't risk showing it on every page load.
    return true;
  }
}

export function markOpeningSeen(moment: NewYear) {
  try {
    if (localStorage.getItem(OPENING_KEY) !== "off") localStorage.setItem(OPENING_KEY, openingId(moment));
  } catch {
    // Storage unavailable; openingSeen() already treats that as seen.
  }
}

/** Fired by the "Watch the fireworks" button; NewYear.tsx listens. */
export const PLAY_OPENING = "juasoh:play-opening";

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
