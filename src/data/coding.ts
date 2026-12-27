import activity from "./github-activity.json";

/**
 * The /coding page's numbers, worked out from github-activity.json (written by
 * scripts/github-activity.mjs before each build). Everything is computed from
 * the file's own `asOf` date, never from the visitor's clock, so the
 * pre-rendered page and the browser always agree.
 */

export type ActivityDay = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4; future: boolean };

const DAY_MS = 86_400_000;
const counts: Record<string, number> = activity.days;

const toDate = (iso: string) => new Date(`${iso}T00:00:00Z`);
const toIso = (date: Date) => date.toISOString().slice(0, 10);

export const ACTIVITY_AS_OF = activity.asOf;
export const ACTIVITY_USER = activity.user;

const end = toDate(activity.asOf);
// 53 columns of Sunday-to-Saturday weeks, the last one holding `asOf`.
const start = new Date(end.getTime() - (52 * 7 + end.getUTCDay()) * DAY_MS);

const max = Math.max(1, ...Object.values(counts));
const level = (count: number): ActivityDay["level"] => {
  if (count === 0) return 0;
  const share = count / max;
  if (share > 0.66) return 4;
  if (share > 0.33) return 3;
  if (share > 0.1) return 2;
  return 1;
};

/** The graph's columns: one array of seven days per week, oldest first. */
export const activityWeeks: ActivityDay[][] = Array.from({ length: 53 }, (_, week) =>
  Array.from({ length: 7 }, (_, weekday) => {
    const date = new Date(start.getTime() + (week * 7 + weekday) * DAY_MS);
    const iso = toIso(date);
    const count = counts[iso] ?? 0;
    return { date: iso, count, level: level(count), future: date > end };
  })
);

const pastDays = activityWeeks.flat().filter((d) => !d.future);

/** Month names over the column where each month starts. */
export const monthLabels = activityWeeks
  .map((week, index) => ({ index, first: week.find((d) => d.date.endsWith("-01") || false) }))
  .filter(({ first, index }) => first && index < 52)
  .map(({ index, first }) => ({
    index,
    label: toDate(first!.date).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" }),
  }));

function longestStreak() {
  let best = 0;
  let run = 0;
  for (const day of pastDays) {
    run = day.count > 0 ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return best;
}

export const activityStats = {
  commits: pastDays.reduce((sum, d) => sum + d.count, 0),
  activeDays: pastDays.filter((d) => d.count > 0).length,
  longestStreak: longestStreak(),
};

/** The three days with the most commits, busiest first. */
export const busiestDays = [...pastDays]
  .filter((d) => d.count > 0)
  .sort((a, b) => b.count - a.count || b.date.localeCompare(a.date))
  .slice(0, 3);

export const formatDay = (iso: string, withYear = true) =>
  toDate(iso).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    ...(withYear ? { year: "numeric" } : {}),
    timeZone: "UTC",
  });
