/**
 * The home page's seasons, in the visitor's own time zone.
 *
 * - `seasons` are the holidays: each has a short note at the top of the page.
 * - `themes` are what drifts down behind the page. Every day has one: the
 *   holiday's own if there is one, else the time of year's.
 *
 * Preview any of them with ?season=<id>, e.g. juasoh.com/?season=thanksgiving
 * or juasoh.com/?season=spring.
 */

export type ThemeId = "winter" | "spring" | "summer" | "autumn" | "new-year" | "independence-day";

export type Theme = {
  id: ThemeId;
  /** What falls or floats behind the page (drawn by components/season/drift.ts). */
  drift: "snow" | "gold-snow" | "petals" | "fireflies" | "leaves" | "fireworks";
  /** What the pause button calls it. */
  noun: string;
};

export const themes: Theme[] = [
  { id: "winter", drift: "snow", noun: "snow" },
  { id: "spring", drift: "petals", noun: "petals" },
  { id: "summer", drift: "fireflies", noun: "fireflies" },
  { id: "autumn", drift: "leaves", noun: "leaves" },
  { id: "new-year", drift: "gold-snow", noun: "snow" },
  { id: "independence-day", drift: "fireworks", noun: "fireworks" },
];

export type SeasonIcon = "snowflake" | "sparkles" | "leaf" | "flag";

export type Season = {
  id: string;
  icon: SeasonIcon;
  /** Is `date` inside this season's window? */
  matches: (date: Date) => boolean;
  /** Overrides the time of year's theme. */
  theme?: ThemeId;
  /** The note's text. Gets the date it's shown on, for anything year-specific. */
  text: (date: Date) => string;
};

const md = (date: Date) => (date.getMonth() + 1) * 100 + date.getDate();

/** Dec to Feb is winter, Mar to May spring, and so on. */
const timeOfYear = (date: Date): ThemeId =>
  (["winter", "spring", "summer", "autumn"] as const)[Math.floor(((date.getMonth() + 1) % 12) / 3)];

/** US Thanksgiving: the fourth Thursday of November. */
function thanksgiving(year: number) {
  const first = new Date(year, 10, 1);
  return new Date(year, 10, 1 + ((11 - first.getDay()) % 7) + 21);
}

export const seasons: Season[] = [
  {
    id: "new-year",
    icon: "sparkles",
    theme: "new-year",
    matches: (d) => md(d) >= 1226 || md(d) <= 103,
    text: (d) => {
      const year = d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear();
      return `Happy New Year. Here's to what we build in ${year}.`;
    },
  },
  {
    id: "winter-holidays",
    icon: "snowflake",
    matches: (d) => md(d) >= 1215 && md(d) <= 1225,
    text: () => "Happy holidays, and thanks for stopping by.",
  },
  {
    id: "independence-day",
    icon: "flag",
    theme: "independence-day",
    matches: (d) => md(d) >= 701 && md(d) <= 704,
    text: () => "Happy Fourth of July.",
  },
  {
    id: "thanksgiving",
    icon: "leaf",
    // The Monday before Thanksgiving through the Sunday after.
    matches: (d) => {
      const day = thanksgiving(d.getFullYear());
      const from = new Date(day.getFullYear(), 10, day.getDate() - 3);
      const to = new Date(day.getFullYear(), 10, day.getDate() + 3, 23, 59, 59);
      return d >= from && d <= to;
    },
    text: () => "Happy Thanksgiving. Grateful you're here.",
  },
];

export const seasonFor = (date: Date) => seasons.find((s) => s.matches(date)) ?? null;

/** Today's theme, or the one named by ?season=. */
export function themeFor(date: Date, preview?: string | null): Theme {
  const holiday = preview ? seasons.find((s) => s.id === preview) : seasonFor(date);
  const id = themes.find((t) => t.id === preview)?.id ?? holiday?.theme;
  if (id) return themes.find((t) => t.id === id)!;
  // A previewed holiday without its own theme borrows the season it falls in.
  const month = preview === "thanksgiving" ? "autumn" : preview === "winter-holidays" ? "winter" : timeOfYear(date);
  return themes.find((t) => t.id === month)!;
}
