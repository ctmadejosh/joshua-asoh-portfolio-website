/**
 * The small seasonal note at the top of the home page. Each season has a date
 * window in the visitor's own time zone and a line of text. Add or change one
 * here; nothing else needs to know about it.
 *
 * Preview any of them with ?season=<id>, e.g. juasoh.com/?season=thanksgiving.
 */

export type SeasonIcon = "snowflake" | "sparkles" | "leaf" | "flag";

export type Season = {
  id: string;
  icon: SeasonIcon;
  /** Is `date` inside this season's window? */
  matches: (date: Date) => boolean;
  /** The note's text. Gets the date it's shown on, for anything year-specific. */
  text: (date: Date) => string;
};

const md = (date: Date) => (date.getMonth() + 1) * 100 + date.getDate();

/** US Thanksgiving: the fourth Thursday of November. */
function thanksgiving(year: number) {
  const first = new Date(year, 10, 1);
  return new Date(year, 10, 1 + ((11 - first.getDay()) % 7) + 21);
}

export const seasons: Season[] = [
  {
    id: "new-year",
    icon: "sparkles",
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
