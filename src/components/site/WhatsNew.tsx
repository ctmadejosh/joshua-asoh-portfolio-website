import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { CHANGELOG_PATH, latestNews } from "@/data/changelogs";
import { projects } from "@/data/projects";

/** One line with the newest addition to any project. The changelog has the rest. */
const WhatsNew = () => {
  const [{ slug, change }] = latestNews(1);
  return (
    <section aria-label="What's new" className="border-b border-border">
      <div className="mx-auto flex max-w-site flex-wrap items-center justify-between gap-x-6 gap-y-1 px-6 py-3 text-sm md:px-10 2xl:px-12">
        <Link to={`${CHANGELOG_PATH}/${slug}`} className="group min-w-0 py-1">
          <span className="mr-2 font-semibold text-primary-ink">What's new</span>
          <span className="group-hover:underline">
            {projects.find((p) => p.thumbnail === slug)?.title}: {change.title}
          </span>
        </Link>
        <Link to={CHANGELOG_PATH} className="group inline-flex items-center gap-1 py-1 font-medium text-primary-ink">
          See every change
          <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </section>
  );
};

export default WhatsNew;
