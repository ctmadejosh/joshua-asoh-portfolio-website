import { Link } from "react-router-dom";
import { SectionHeading, StatusBadge } from "@/components/site/Cards";
import Tile from "@/components/tiles/Tile";
import { projects, type Project } from "@/data/projects";

/** Shown first, and the first two at a larger size. The rest follow in the order of projects.ts. */
const FIRST = ["video-editing-workflow", "muta-igbo", "social-planner", "rosewood-rounds"];

const ProjectTile = ({ project, lead }: { project: Project; lead: boolean }) => (
  <li
    className={`w-[82%] shrink-0 snap-start sm:w-auto ${lead ? "sm:col-span-1 lg:col-span-3" : "lg:col-span-2"}`}
    data-reveal
  >
    <Link
      to={project.caseStudy ? `/work/${project.caseStudy}` : `/projects#${project.thumbnail}`}
      data-tile
      className="surface-card group flex h-full flex-col overflow-hidden hover:border-border-strong"
    >
      <Tile name={project.thumbnail} />
      <span className="flex flex-1 items-start justify-between gap-3 px-5 py-4">
        <span>
          <span className={`block font-display font-semibold leading-snug transition-colors group-hover:text-primary-ink ${lead ? "text-xl" : "text-lg"}`}>
            {project.title}
          </span>
          <span className="mt-1 block text-[0.95rem] leading-snug text-muted-foreground">{project.short}</span>
        </span>
        {project.status && <StatusBadge status={project.status} />}
      </span>
    </Link>
  </li>
);

/** Every personal project as a moving tile: a grid, or a row to swipe on a phone. */
const SideProjects = () => {
  const ordered = [...FIRST.map((name) => projects.find((p) => p.thumbnail === name)!), ...projects.filter((p) => !FIRST.includes(p.thumbnail))];
  return (
    <section aria-label="Made in my own time" className="pt-20 md:pt-28">
      <SectionHeading
        title="Made in my own time"
        description="Apps, a game, and my family's business websites. Each picture shows what the project does."
        action={{ label: "About each project", to: "/projects" }}
      />
      <ul className="-mx-6 flex snap-x snap-mandatory scroll-px-6 gap-4 overflow-x-auto px-6 pb-3 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-6">
        {ordered.map((project, i) => (
          <ProjectTile key={project.thumbnail} project={project} lead={i < 2} />
        ))}
      </ul>
    </section>
  );
};

export default SideProjects;
