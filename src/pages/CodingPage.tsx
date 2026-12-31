import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import Seo from "@/components/site/Seo";
import { Container, PageIntro } from "@/components/site/Cards";
import TerminalCard from "@/components/site/TerminalCard";
import { GITHUB_URL } from "@/data/site";
import {
  ACTIVITY_AS_OF,
  activityStats,
  activityWeeks,
  busiestDays,
  formatDay,
  monthLabels,
} from "@/data/coding";

const CELL = 11;
const GAP = 3;
const STEP = CELL + GAP;
const TOP = 16; // room for the month names
const LEFT = 26; // room for the weekday names
const WIDTH = LEFT + activityWeeks.length * STEP;
const HEIGHT = TOP + 7 * STEP;

// Level 0 is an empty square; 1–4 get stronger shades of the site's blue.
const SHADES = ["fill-muted", "fill-primary/25", "fill-primary/50", "fill-primary/75", "fill-primary"];

const plural = (n: number, word: string) => `${n.toLocaleString("en-US")} ${word}${n === 1 ? "" : "s"}`;

const ActivityGraph = () => (
  <figure className="surface-card px-4 py-5 sm:px-6">
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="block h-auto w-full"
      role="img"
      aria-label={`Commits per day over the last year: ${plural(activityStats.commits, "commit")} on ${plural(activityStats.activeDays, "day")}.`}
    >
      {monthLabels.map(({ index, label }) => (
        <text key={`${label}-${index}`} x={LEFT + index * STEP} y={10} className="fill-subtle text-[9px]">
          {label}
        </text>
      ))}
      {["Mon", "Wed", "Fri"].map((label, i) => (
        <text key={label} x={0} y={TOP + (1 + i * 2) * STEP + CELL - 2} className="fill-subtle text-[9px]">
          {label}
        </text>
      ))}
      {activityWeeks.map((week, w) =>
        week.map((day, d) =>
          day.future ? null : (
            <rect
              key={day.date}
              x={LEFT + w * STEP}
              y={TOP + d * STEP}
              width={CELL}
              height={CELL}
              rx={2}
              className={SHADES[day.level]}
            >
              <title>{`${day.count === 0 ? "No" : day.count} commit${day.count === 1 ? "" : "s"} on ${formatDay(day.date)}`}</title>
            </rect>
          )
        )
      )}
    </svg>
    <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-subtle">
      <span>Updated {formatDay(ACTIVITY_AS_OF)}</span>
      <span className="flex items-center gap-1.5" aria-hidden="true">
        Fewer
        {SHADES.map((shade) => (
          <svg key={shade} width={CELL} height={CELL} viewBox={`0 0 ${CELL} ${CELL}`}>
            <rect width={CELL} height={CELL} rx={2} className={shade} />
          </svg>
        ))}
        More
      </span>
    </figcaption>
  </figure>
);

const CodingPage = () => (
  <Container>
    <Seo
      title="Coding"
      description="Joshua Asoh's public GitHub activity over the last year: commits per day, busiest days, and longest streak."
      breadcrumbs={[["Coding", "/coding"]]}
    />
    <PageIntro eyebrow="Coding" title="What I've been building in public">
      Commits to my public GitHub repositories over the last year. Most of my day-to-day work at The
      Hartford lives in private repositories, so it doesn't show up here. For what these commits add up
      to, see{" "}
      <Link to="/projects" className="text-link">
        Projects
      </Link>
      .
    </PageIntro>

    <dl className="mb-8 grid gap-4 sm:grid-cols-3">
      {[
        { label: "Commits in the last year", value: activityStats.commits.toLocaleString("en-US") },
        { label: "Days with a commit", value: activityStats.activeDays.toLocaleString("en-US") },
        { label: "Longest streak", value: plural(activityStats.longestStreak, "day") },
      ].map((stat) => (
        <div key={stat.label} className="surface-card px-5 py-4">
          <dt className="text-sm text-muted-foreground">{stat.label}</dt>
          <dd className="mt-1 font-display text-3xl font-bold tracking-tight">{stat.value}</dd>
        </div>
      ))}
    </dl>

    <ActivityGraph />

    <div className="mt-12 max-w-3xl">
      <TerminalCard />
    </div>

    {busiestDays.length > 0 && (
      <section className="mt-12" aria-labelledby="busiest-days">
        <h2 id="busiest-days" className="text-2xl font-bold tracking-tight">
          Busiest days
        </h2>
        <ol className="mt-4 divide-y divide-border border-y border-border">
          {busiestDays.map((day) => (
            <li key={day.date} className="flex items-center justify-between py-3">
              <span>{formatDay(day.date)}</span>
              <span className="font-medium">{plural(day.count, "commit")}</span>
            </li>
          ))}
        </ol>
      </section>
    )}

    <p className="mt-10 text-muted-foreground">
      The full history is on{" "}
      <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="text-link inline-flex items-center gap-1">
        GitHub
        <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
      .
    </p>
  </Container>
);

export default CodingPage;
