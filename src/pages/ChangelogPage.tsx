import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import ChangeList from "@/components/site/ChangeList";
import Seo from "@/components/site/Seo";
import { Container, PageIntro } from "@/components/site/Cards";
import { CHANGE_KINDS, CHANGELOG_PATH, formatMonth, getChangelog, type ChangeKind } from "@/data/changelogs";
import { projects } from "@/data/projects";
import NotFound from "./NotFound";

const ChangelogPage = () => {
  const { slug } = useParams();
  const log = getChangelog(slug);
  const project = projects.find((p) => p.thumbnail === slug);
  const [filter, setFilter] = useState<ChangeKind | null>(null);
  const [showTech, setShowTech] = useState(false);
  if (!log || !project) return <NotFound />;

  const count = (kind: ChangeKind) => log.changes.filter((c) => c.kind === kind).length;
  const kinds = CHANGE_KINDS.filter(({ kind }) => count(kind) > 0);
  const shown = log.changes.filter((c) => !filter || c.kind === filter);
  const hasTech = log.changes.some((c) => c.tech || c.tradeoff);
  const months = [...new Set(shown.map((c) => c.date.slice(0, 7)))];
  const path = `${CHANGELOG_PATH}/${log.slug}`;

  return (
    <Container>
      <Seo
        title={`${project.title}: what's changed`}
        description={`Every change to ${project.title}, newest first and in plain English: what was added, improved and fixed, and when.`}
        breadcrumbs={[
          ["Projects", "/projects"],
          ["Changelog", CHANGELOG_PATH],
          [project.title, path],
        ]}
      />
      <PageIntro eyebrow="Changelog" title={project.title}>
        <p>What was added, improved and fixed, newest first.{hasTech && " Open an entry's notes for how it works and what I traded off."}</p>
        {log.source && <p className="mt-3 text-base">{log.source}</p>}
        <p className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-base">
          <Link to={CHANGELOG_PATH} className="text-link inline-flex items-center gap-1.5">
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            All projects
          </Link>
          {project.caseStudy && (
            <Link to={`/work/${project.caseStudy}`} className="text-link">
              Read how it's built
            </Link>
          )}
        </p>
      </PageIntro>

      <div className="max-w-3xl">
        {kinds.length > 1 && (
          <div role="group" aria-label="Show" className="mb-10 flex flex-wrap gap-2">
            {[null, ...kinds.map(({ kind }) => kind)].map((kind) => (
              <button
                key={kind ?? "all"}
                type="button"
                aria-pressed={filter === kind}
                onClick={() => setFilter(kind)}
                className={`min-h-11 rounded-full border px-4 text-sm font-medium transition-colors ${
                  filter === kind
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border-strong text-muted-foreground hover:text-foreground"
                }`}
              >
                {kind ?? "Everything"} ({kind ? count(kind) : log.changes.length})
              </button>
            ))}
          </div>
        )}

        {hasTech && (
          <button type="button" aria-pressed={showTech} onClick={() => setShowTech(!showTech)} className="text-link mb-8 min-h-11 text-sm font-medium">
            {showTech ? "Hide all technical notes" : "Show all technical notes"}
          </button>
        )}

        <div className="space-y-12">
          {months.map((month) => (
            <section key={month} aria-labelledby={`m-${month}`}>
              <h2 id={`m-${month}`} className="mb-4 text-2xl font-semibold tracking-tight">
                {formatMonth(month)}
              </h2>
              <ChangeList changes={shown.filter((c) => c.date.startsWith(month))} repo={log.repo} open={showTech} />
            </section>
          ))}
        </div>
      </div>
    </Container>
  );
};

export default ChangelogPage;
