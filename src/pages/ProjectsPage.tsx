import { Link } from "react-router-dom";
import Seo from "@/components/site/Seo";
import { Container, PageIntro, ProjectCard } from "@/components/site/Cards";
import { CHANGELOG_PATH } from "@/data/changelogs";
import { projects } from "@/data/projects";
import { GITHUB_URL } from "@/data/site";

const ProjectsPage = () => (
  <Container>
    <Seo
      title="Projects"
      description="Side projects by Joshua Asoh: a social planner, a video editing workflow, an Igbo learning app, websites for a family home care agency and exam center, a multi-agent workflow platform, a study game for nursing students, AI lead generation, a hackathon portfolio manager, AI developer tooling, and this website."
      breadcrumbs={[["Projects", "/projects"]]}
    />
    <PageIntro eyebrow="Projects" title="Things I've built on my own">
      Things I build outside work. Each one links to its code or to documentation of how it works. For team work, see the{" "}
      <Link to="/work" className="text-link">
        case studies
      </Link>
      , and for what's new, the{" "}
      <Link to={CHANGELOG_PATH} className="text-link">
        changelog
      </Link>
      . More is on{" "}
      <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="text-link">
        GitHub<span className="sr-only"> (opens in a new tab)</span>
      </a>
      .
    </PageIntro>
    <div className="grid gap-4 md:grid-cols-2">
      {projects.map((project, i) => (
        <ProjectCard key={project.title} project={project} index={i} />
      ))}
    </div>
  </Container>
);

export default ProjectsPage;
