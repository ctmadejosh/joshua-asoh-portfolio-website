export type Project = {
  title: string;
  /** Name of the card's picture in public/thumbs/, made by scripts/thumbnails.mjs. The case study's slug if there is one. */
  thumbnail: string;
  /** One plain-English line for the home page's tile. */
  short: string;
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
  /** The site's address, when its visitor total is public. Must be in LISTED_SITES in services/contact/status.py. */
  statsHost?: string;
};

export type ProjectStatus = "Live" | "Beta";

export type ProjectLink = {
  kind: "site" | "source" | "docs";
  url: string;
  /** Defaults to "Visit the site", "View the code on GitHub" or "Read the documentation". */
  label?: string;
};

const docs = (name: string): ProjectLink => ({
  kind: "docs",
  url: `https://github.com/ctmadejosh/joshua-asoh-portfolio-website/blob/main/docs/projects/${name}.md`,
});

export const projects: Project[] = [
  {
    title: "Social planner",
    thumbnail: "social-planner",
    short: "Write a post once, and it goes out on four networks on time.",
    context: "Personal, 2026",
    description:
      "My own social media scheduler: write a post once and schedule it for Instagram, Threads, LinkedIn and TikTok, with stats and one inbox. Built with Claude around one rule: never post twice. Tested against simulated networks; real accounts are next.",
    stack: ["JavaScript", "Cloudflare Workers", "D1", "R2"],
    status: "Beta",
    links: [docs("social-planner")],
    caseStudy: "social-planner",
  },
  {
    title: "Josh's Edits",
    thumbnail: "video-editing-workflow",
    short: "Raw clips go in, and finished vertical videos come out.",
    context: "Personal, 2026",
    description:
      "How my raw clips become finished vertical videos: Python and FFmpeg scripts, a design system for the look, Claude as the editor I direct, and a site to watch and save every version.",
    stack: ["Python", "FFmpeg", "Cloudflare Workers", "R2"],
    status: "Live",
    links: [docs("video-editing-workflow")],
    caseStudy: "video-editing-workflow",
  },
  {
    title: "Mụta Igbo",
    thumbnail: "muta-igbo",
    short: "Everyday Igbo phrases, matched to the time of day.",
    context: "Personal, 2026",
    description:
      "An app for English speakers learning Igbo. It offers phrases for the time of day, spells out how to say them, brings back the ones you forget, and translates short phrases with AI.",
    stack: ["JavaScript", "Cloudflare Workers", "Workers AI"],
    status: "Live",
    links: [{ kind: "site", url: "https://igbo.juasoh.com", label: "Open the app" }, docs("muta-igbo")],
    caseStudy: "muta-igbo",
    statsHost: "igbo.juasoh.com",
  },
  {
    title: "VNS Caregivers website",
    thumbnail: "vns-caregivers-website",
    short: "A home care site made for readers over 60.",
    context: "Family business, 2026",
    description:
      "A redesign of my parents' home care agency site, moved off Weebly to a static site on Cloudflare Workers. Built for readers over 60: large type, the phone number on every screen, mega menus, a caregiver portal, and a documented design system.",
    stack: ["HTML/CSS", "JavaScript", "Cloudflare Workers", "Design system"],
    status: "Live",
    links: [{ kind: "site", url: "https://vnscaregivers.com" }, docs("vns-caregivers-website")],
    caseStudy: "vns-caregivers-website",
  },
  {
    title: "Metro Testing Service website",
    thumbnail: "metro-testing-website",
    short: "A calmer first visit to my family's exam center.",
    context: "Family business, 2026",
    description:
      "A redesign for my family's exam test center, made for nervous first-time visitors: real photos, one set of hours, a step-by-step test-day guide, and a button that puts the exam on your calendar. Launching on metrotestingct.com soon.",
    stack: ["HTML/CSS", "JavaScript", "Cloudflare Workers", "Design system"],
    status: "Beta",
    links: [docs("metro-testing-website")],
    caseStudy: "metro-testing-website",
  },
  {
    title: "AgentFlow",
    thumbnail: "agentflow",
    short: "Several AI helpers split a job and bring back one answer.",
    context: "Personal learning project, 2026",
    description:
      "A multi-agent workflow platform I'm building to learn agent architecture. A policy router sends each request to the right agent, a DAG orchestrator runs multi-step workflows in parallel with timeouts and fallbacks, and every decision is traced. It calls three free public APIs and runs on a mock LLM by default, with Claude as an option.",
    stack: ["Python", "FastAPI", "asyncio", "Anthropic API", "pytest"],
    status: "Beta",
    links: [docs("agentflow")],
  },
  {
    title: "Rosewood Rounds",
    thumbnail: "rosewood-rounds",
    short: "A cozy game where nursing students visit patients around town.",
    context: "Personal, 2026",
    description:
      "A cozy, original browser game for nursing students. You walk a small town as a doctor, visit patients, work out what's causing their symptoms, and give an SBAR handoff, with NCLEX-style questions along the way. Built phone-first; it can turn your own class notes (PDF or Word) into practice, all in the browser, with progress saved on the device.",
    stack: ["JavaScript", "HTML Canvas", "pdf.js", "Cloudflare Workers"],
    status: "Live",
    links: [{ kind: "site", url: "https://nursing.juasoh.com", label: "Play it" }, { kind: "source", url: "https://github.com/ctmadejosh/rosewood-rounds" }, docs("rosewood-rounds")],
    statsHost: "nursing.juasoh.com",
  },
  {
    title: "AI-Powered Lead Generation",
    thumbnail: "lead-generation",
    short: "Finds people online who are asking for home care.",
    context: "Personal",
    description:
      "Lead generation and outreach automation for a home care agency. It finds caregiving-related Reddit posts, scores them with AI, and logs leads and outreach in Airtable.",
    stack: ["Python", "OpenAI", "PRAW", "Airtable"],
    links: [{ kind: "source", url: "https://github.com/ctmadejosh/AI-Powered-Lead-Generation" }],
  },
  {
    title: "Kate AI",
    thumbnail: "kate-ai",
    short: "Ask about your stocks in plain words. Built at a hackathon.",
    context: "FactSet externship hackathon, 2024",
    description:
      "A Streamlit smart portfolio manager built for the hackathon that closed a two-week externship with 15 selected participants. It uses FactSet and news data to answer questions about stocks and portfolios.",
    stack: ["Python", "AI/ML", "Streamlit"],
    links: [{ kind: "source", url: "https://github.com/ctmadejosh/MESH-Hackathon" }],
  },
  {
    title: "AI Tools",
    thumbnail: "ai-tools",
    short: "Ready-made instructions that help AI work safely on code.",
    context: "Personal",
    description:
      "A toolkit for AI-assisted development: reusable agent skills for repo scanning, shipping changes, docs, tests, and releases, plus instruction files that act as guardrails.",
    stack: ["Node.js", "Agent skills"],
    status: "Live",
    links: [{ kind: "source", url: "https://github.com/ctmadejosh/ai-tools" }],
  },
  {
    title: "This website",
    thumbnail: "this-website",
    short: "The site you're on, with its own cloud services behind it.",
    context: "Personal, ongoing",
    description:
      "A pre-rendered React and TypeScript site on Cloudflare Workers, with a serverless AWS contact backend in Terraform (Lambda, API Gateway, DynamoDB, SES) and CI/CD in GitHub Actions.",
    stack: ["React", "TypeScript", "Cloudflare Workers", "AWS", "Terraform", "GitHub Actions"],
    status: "Live",
    links: [{ kind: "source", url: "https://github.com/ctmadejosh/joshua-asoh-portfolio-website" }],
    caseStudy: "this-website",
    statsHost: "juasoh.com",
  },
];
