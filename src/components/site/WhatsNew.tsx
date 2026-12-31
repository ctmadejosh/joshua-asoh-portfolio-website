import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { CHANGELOG_PATH, formatChangeDate, latestNews } from "@/data/changelogs";
import { projects } from "@/data/projects";

/** The newest addition to each project, so a first visit shows what I've been working on lately. */
const WhatsNew = () => (
  <section aria-labelledby="whats-new-heading" className="grid gap-6 border-b border-border py-12 md:py-16 lg:grid-cols-[minmax(0,0.6fr)_minmax(0,1.4fr)] lg:gap-14">
    <div>
      <h2 id="whats-new-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
        What's new
      </h2>
      <p className="mt-3 max-w-sm text-lg text-muted-foreground">What I've been working on lately, project by project.</p>
      <Link to={CHANGELOG_PATH} className="group mt-5 inline-flex items-center gap-1.5 font-medium text-primary-ink">
        See every change
        <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </Link>
    </div>
    <ol className="divide-y divide-border border-y border-border">
      {latestNews(4).map(({ slug, change }) => (
        <li key={slug}>
          <Link to={`${CHANGELOG_PATH}/${slug}`} className="group grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[9.5rem_minmax(0,1fr)]">
            <span className="text-sm text-subtle sm:pt-1">
              <span className="font-medium text-foreground">{projects.find((p) => p.thumbnail === slug)?.title}</span>
              <span className="sm:hidden">, </span>
              <time dateTime={change.date} className="sm:block">
                {formatChangeDate(change.date)}
              </time>
            </span>
            <span className="min-w-0">
              <span className="block font-display text-lg font-semibold leading-snug transition-colors group-hover:text-primary-ink">
                {change.title}
              </span>
              <span className="mt-0.5 block text-muted-foreground">{change.note}</span>
            </span>
          </Link>
        </li>
      ))}
    </ol>
  </section>
);

export default WhatsNew;
