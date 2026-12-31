import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import CardDeck from "@/components/site/CardDeck";
import { StatusBadge } from "@/components/site/Cards";
import Tile from "@/components/tiles/Tile";
import { projects } from "@/data/projects";
import type { CaseStudy } from "@/data/work";

/** Shown first. The rest follow in the order of projects.ts. */
const FIRST = ["video-editing-workflow", "muta-igbo", "social-planner", "rosewood-rounds"];

/** A card in a stack. Its background is solid, so the cards behind don't show through. */
const StackCard = ({ to, picture, active, near, children }: { to: string; picture: string; active: boolean; near: boolean; children: ReactNode }) => (
  <Link
    to={to}
    data-tile
    draggable={false}
    className="group flex h-full flex-col overflow-hidden rounded-xl border border-border-strong bg-card shadow-md transition-colors hover:border-primary/50"
  >
    {near ? <Tile name={picture} active={active} /> : <span className="block aspect-video border-b border-border" />}
    <span className="flex flex-1 items-start justify-between gap-3 px-5 py-4">{children}</span>
  </Link>
);

const titleClass = "block font-display text-xl font-semibold leading-snug transition-colors group-hover:text-primary-ink";

/** The home page's two stacks of cards: work for employers, and my own projects. */
const HomeDecks = ({ studies }: { studies: CaseStudy[] }) => {
  const ordered = [...FIRST.map((name) => projects.find((p) => p.thumbnail === name)!), ...projects.filter((p) => !FIRST.includes(p.thumbnail))];
  return (
    <div className="grid gap-x-10 gap-y-14 pt-14 md:grid-cols-2 md:pt-20 lg:gap-x-14">
      <CardDeck
        title="At work"
        description="What I've built for employers, and what came of it."
        action={{ label: "All case studies", to: "/work" }}
        cards={studies.map((study) => ({
          key: study.slug,
          render: (state) => (
            <StackCard to={`/work/${study.slug}`} picture={study.slug} {...state}>
              <span>
                <span className={titleClass}>{study.title}</span>
                <span className="mt-1 block text-[0.95rem] leading-snug text-muted-foreground">{study.eyebrow}</span>
              </span>
            </StackCard>
          ),
        }))}
      />
      <CardDeck
        title="Made in my own time"
        description="Apps, a game, and my family's websites."
        action={{ label: "All projects", to: "/projects" }}
        cards={ordered.map((project) => ({
          key: project.thumbnail,
          render: (state) => (
            <StackCard to={project.caseStudy ? `/work/${project.caseStudy}` : `/projects#${project.thumbnail}`} picture={project.thumbnail} {...state}>
              <span>
                <span className={titleClass}>{project.title}</span>
                <span className="mt-1 block text-[0.95rem] leading-snug text-muted-foreground">{project.short}</span>
              </span>
              {project.status && <StatusBadge status={project.status} />}
            </StackCard>
          ),
        }))}
      />
    </div>
  );
};

export default HomeDecks;
