export type Project = {
  title: string;
  context: string;
  description: string;
  stack: string[];
  /**
   * Whether the project is running today. "Live" means anyone can use it now;
   * "Beta" means it works but is still changing. Leave it out for finished or
   * one-off work (a hackathon entry, a code sample) so the badge never overstates.
   */
  status?: ProjectStatus;
  /** Outbound links, in order: the live site or demo first, then the source. */
  links?: ProjectLink[];
  caseStudy?: string;
};

export type ProjectStatus = "Live" | "Beta";

export type ProjectLink = {
  kind: "site" | "source";
  url: string;
  /** Defaults to "Visit the site" or "View the code on GitHub". */
  label?: string;
};

export const projects: Project[] = [
  {
    title: "Social planner",
    context: "Personal, 2026",
    description:
      "My own social media scheduler: write a post once and schedule it for Instagram, Threads, LinkedIn and TikTok, with stats and one inbox. Built with Claude around one rule: never post twice. Tested against simulated networks; real accounts are next.",
    stack: ["JavaScript", "Cloudflare Workers", "D1", "R2"],
    status: "Beta",
    caseStudy: "social-planner",
  },
  {
    title: "Josh's Edits",
    context: "Personal, 2026",
    description:
      "How my raw clips become finished vertical videos: Python and FFmpeg scripts, a design system for the look, Claude as the editor I direct, and a site to watch and save every version.",
    stack: ["Python", "FFmpeg", "Cloudflare Workers", "R2"],
    status: "Live",
    caseStudy: "video-editing-workflow",
  },
  {
    title: "VNS Caregivers website",
    context: "Family business, 2026",
    description:
      "A redesign of my parents' home care agency site, moved off Weebly to a static site on Cloudflare Workers. Built for readers over 60: large type, the phone number on every screen, mega menus, a caregiver portal, and a documented design system.",
    stack: ["HTML/CSS", "JavaScript", "Cloudflare Workers", "Design system"],
    status: "Live",
    links: [{ kind: "site", url: "https://vnscaregivers.com" }],
  },
  {
    title: "AgentFlow",
    context: "Personal learning project, 2026",
    description:
      "A multi-agent workflow platform I'm building to learn agent architecture. A policy router sends each request to the right agent, a DAG orchestrator runs multi-step workflows in parallel with timeouts and fallbacks, and every decision is traced. It calls three free public APIs and runs on a mock LLM by default, with Claude as an option.",
    stack: ["Python", "FastAPI", "asyncio", "Anthropic API", "pytest"],
    status: "Beta",
  },
  {
    title: "Rosewood Rounds",
    context: "Personal, 2026",
    description:
      "A cozy, original browser game for nursing students. You walk a small town as a doctor, visit patients, work out what's causing their symptoms, and give an SBAR handoff, with NCLEX-style questions along the way. Built phone-first; it can turn your own class notes (PDF or Word) into practice, all in the browser, with progress saved on the device.",
    stack: ["JavaScript", "HTML Canvas", "pdf.js", "Cloudflare Workers"],
    status: "Live",
    links: [{ kind: "site", url: "https://nursing.juasoh.com", label: "Play it" }],
  },
  {
    title: "AI-Powered Lead Generation",
    context: "Personal",
    description:
      "Lead generation and outreach automation for a home care agency. It finds caregiving-related Reddit posts, scores them with AI, and logs leads and outreach in Airtable.",
    stack: ["Python", "OpenAI", "PRAW", "Airtable"],
    links: [{ kind: "source", url: "https://github.com/ctmadejosh/AI-Powered-Lead-Generation" }],
  },
  {
    title: "Kate AI",
    context: "FactSet externship hackathon, 2024",
    description:
      "A Streamlit smart portfolio manager built for the hackathon that closed a two-week externship with 15 selected participants. It uses FactSet and news data to answer questions about stocks and portfolios.",
    stack: ["Python", "AI/ML", "Streamlit"],
    links: [{ kind: "source", url: "https://github.com/ctmadejosh/MESH-Hackathon" }],
  },
  {
    title: "AI Tools",
    context: "Personal",
    description:
      "A toolkit for AI-assisted development: reusable agent skills for repo scanning, shipping changes, docs, tests, and releases, plus instruction files that act as guardrails.",
    stack: ["Node.js", "Agent skills"],
    status: "Live",
    links: [{ kind: "source", url: "https://github.com/ctmadejosh/ai-tools" }],
  },
  {
    title: "This website",
    context: "Personal, ongoing",
    description:
      "A pre-rendered React and TypeScript site on Cloudflare Workers, with a serverless AWS contact backend in Terraform (Lambda, API Gateway, DynamoDB, SES) and CI/CD in GitHub Actions.",
    stack: ["React", "TypeScript", "Cloudflare Workers", "AWS", "Terraform", "GitHub Actions"],
    status: "Live",
    links: [{ kind: "source", url: "https://github.com/ctmadejosh/joshua-asoh-portfolio-website" }],
    caseStudy: "this-website",
  },
];
