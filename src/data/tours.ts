import { caseStudies, readingMinutes } from "./work";

/**
 * Short guided routes through the site, one per kind of visitor. The home page
 * asks "What brings you here?" and shows the route; once someone starts one,
 * the link at the bottom of each stop leads to the next (NextPageLink.tsx).
 *
 * Keep a route to four stops, and make each stop answer a question that
 * visitor would really ask. e2e/home.spec.ts walks every route.
 */
export type TourStop = {
  to: string;
  title: string;
  /** What this visitor gets from the page, in one plain sentence. */
  why: string;
  minutes?: number;
};

export type Tour = { id: string; label: string; intro: string; stops: TourStop[] };

const caseStudyMinutes = (slug: string) => readingMinutes(caseStudies.find((s) => s.slug === slug)!);

export const tours: Tour[] = [
  {
    id: "hiring",
    label: "I'm hiring",
    intro: "See what I've done, where I've done it, and how to reach me.",
    stops: [
      { to: "/work/atlas-developer-platform", title: "What I'm building now", why: "The platform thousands of engineers use, and which parts of it are mine.", minutes: caseStudyMinutes("atlas-developer-platform") },
      { to: "/experience", title: "Where I've worked", why: "Every role, plus my degrees, certifications and tools." },
      { to: "/about", title: "Who I am", why: "How I got here, and what I do outside the job." },
      { to: "/contact", title: "Say hello", why: "I usually reply within a business day." },
    ],
  },
  {
    id: "engineer",
    label: "I'm an engineer",
    intro: "Skip the pitch. Here's the architecture, the code and the trade-offs.",
    stops: [
      { to: "/work/this-website", title: "Take this site apart", why: "React on Cloudflare, serverless AWS, Terraform and CI/CD, with the source public.", minutes: caseStudyMinutes("this-website") },
      { to: "/work/social-planner", title: "A system that can't post twice", why: "Safe retries when a network times out and you don't know if it worked.", minutes: caseStudyMinutes("social-planner") },
      { to: "/work/atlas-developer-platform", title: "Tooling at company scale", why: "A CLI, a desktop agent, a VS Code extension and the telemetry behind them.", minutes: caseStudyMinutes("atlas-developer-platform") },
      { to: "/coding", title: "What I'm committing", why: "A year of public commits, with links to the code." },
    ],
  },
  {
    id: "curious",
    label: "Just looking around",
    intro: "The fun stuff, no technical background needed.",
    stops: [
      { to: "/work/muta-igbo", title: "Learn a little Igbo", why: "An app that teaches the phrases you'd actually say today.", minutes: caseStudyMinutes("muta-igbo") },
      { to: "/work/video-editing-workflow", title: "Watch how I edit videos", why: "How party clips turn into finished videos.", minutes: caseStudyMinutes("video-editing-workflow") },
      { to: "/about", title: "Meet me", why: "Photos and the road from school to here." },
      { to: "/projects", title: "See everything I've made", why: "Apps, a game, and my family's websites." },
    ],
  },
];
