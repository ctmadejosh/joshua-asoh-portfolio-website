import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { CHANGELOG_PATH, formatChangeDate, latestNews } from "@/data/changelogs";
import { projects } from "@/data/projects";

/** The newest addition to three projects, by title only. The changelog has the rest. */
const WhatsNew = () => (
  <section aria-labelledby="whats-new-heading" className="border-b border-border py-8 md:py-10">
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <h2 id="whats-new-heading" className="text-2xl font-bold tracking-tight sm:text-3xl">
        What's new
      </h2>
      <Link to={CHANGELOG_PATH} className="group inline-flex items-center gap-1.5 font-medium text-primary-ink">
        See every change
        <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </Link>
    </div>
    <ol className="mt-4 grid gap-x-8 md:grid-cols-3">
      {latestNews(3).map(({ slug, change }) => (
        <li key={slug} className="border-t border-border">
          <Link to={`${CHANGELOG_PATH}/${slug}`} className="group block py-3">
            <span className="block text-sm text-subtle">
              <span className="font-medium text-foreground">{projects.find((p) => p.thumbnail === slug)?.title}</span>
              {", "}
              <time dateTime={change.date}>{formatChangeDate(change.date)}</time>
            </span>
            <span className="mt-0.5 block font-display text-lg font-semibold leading-snug transition-colors group-hover:text-primary-ink">
              {change.title}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  </section>
);

export default WhatsNew;
