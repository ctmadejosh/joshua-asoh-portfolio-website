import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Seo from "@/components/site/Seo";
import { Container, PageIntro } from "@/components/site/Cards";
import { CHANGE_KINDS, CHANGELOG_PATH, formatChangeDate, getChangelog } from "@/data/changelogs";
import { projects } from "@/data/projects";

const ChangelogIndexPage = () => (
  <Container>
    <Seo
      title="Changelog"
      description="What changed on each of Joshua Asoh's projects and when, in plain English: new features, improvements, fixes and upkeep."
      breadcrumbs={[
        ["Projects", "/projects"],
        ["Changelog", CHANGELOG_PATH],
      ]}
    />
    <PageIntro eyebrow="Projects" title="What's changed">
      Pick a project to see everything that was added, improved or fixed, newest first.
    </PageIntro>

    <ul className="grid gap-4 md:grid-cols-2">
      {projects.map((project) => {
        const log = getChangelog(project.thumbnail);
        if (!log) return null;
        const [latest] = log.changes;
        return (
          <li key={log.slug}>
            <Link to={`${CHANGELOG_PATH}/${log.slug}`} className="surface-card group flex h-full flex-col px-6 py-6 hover:border-border-strong">
              <h2 className="text-xl font-semibold tracking-tight transition-colors group-hover:text-primary-ink">{project.title}</h2>
              <p className="mt-2 text-muted-foreground">
                Latest: {latest.title}
                <span className="block text-sm text-subtle">
                  <time dateTime={latest.date}>{formatChangeDate(latest.date)}</time>
                </span>
              </p>
              <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-medium text-primary-ink">
                {log.changes.length === 1 ? "See the change" : `See all ${log.changes.length} changes`}
                <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          </li>
        );
      })}
    </ul>

    <section aria-labelledby="kinds-heading" className="mt-14 max-w-3xl">
      <h2 id="kinds-heading" className="text-2xl font-semibold tracking-tight">
        What the labels mean
      </h2>
      <dl className="mt-4 space-y-2">
        {CHANGE_KINDS.map(({ kind, meaning }) => (
          <div key={kind} className="grid gap-1 sm:grid-cols-[11rem_1fr]">
            <dt className="font-semibold">{kind}</dt>
            <dd className="text-muted-foreground">{meaning}</dd>
          </div>
        ))}
      </dl>
    </section>
  </Container>
);

export default ChangelogIndexPage;
