export const SITE_URL = "https://juasoh.com";
export const SITE_NAME = "Joshua Asoh";
export const SITE_ROLE = "Platform Engineer at The Hartford";
export const RESUME_PATH = "/Joshua_Asoh_Resume.pdf";
export const EMAIL = "Joshua.asoh@my.ccsu.edu";
export const LINKEDIN_URL = "https://www.linkedin.com/in/joshua-asoh";
export const GITHUB_URL = "https://github.com/ctmadejosh";

/**
 * The contact form's backend: API Gateway + Lambda + DynamoDB + SES on AWS,
 * defined in infra/contact. Override with VITE_CONTACT_API_URL to test against
 * the default execute-api URL before aws.juasoh.com is attached.
 */
export const CONTACT_API_URL: string =
  (import.meta.env.VITE_CONTACT_API_URL as string | undefined) || "https://aws.juasoh.com/contact";

/** The private admin API (/messages, /sites, /traffic, /costs), on the same API as the form. */
export const ADMIN_API_URL = CONTACT_API_URL.replace(/\/contact$/, "");

/** The public status API behind juasoh.com/status (no login). */
export const STATUS_API_URL = `${ADMIN_API_URL}/status`;

/** Public visitor totals (no login): services/contact/status.py. */
export const STATS_API_URL = `${ADMIN_API_URL}/stats`;

/** This site's repository, for the status page's deploy history. */
export const GITHUB_REPO_URL = "https://github.com/ctmadejosh/joshua-asoh-portfolio-website";
export const GITHUB_REPO_API = "https://api.github.com/repos/ctmadejosh/joshua-asoh-portfolio-website";

/**
 * The Data Studio (formerly Looker Studio) report shown on the inbox's Analytics tab: its embed URL
 * (File → Embed report → Embed URL). Only Google accounts the report is shared
 * with can see its data, so it can sit in the page source.
 */
export const LOOKER_STUDIO_EMBED_URL: string =
  (import.meta.env.VITE_LOOKER_STUDIO_EMBED_URL as string | undefined) ||
  "https://datastudio.google.com/embed/reporting/7bb99910-d89e-4aa8-ab26-7b310e583ab6/page/PyDGG";

/**
 * Sign-in for juasoh.com/inbox: Cognito's hosted login page and the app
 * client ID (both public, not secrets), from `terraform output` in
 * infra/contact. An empty clientId shows "not set up yet" on the page.
 */
export const INBOX_AUTH = {
  domain:
    (import.meta.env.VITE_INBOX_AUTH_DOMAIN as string | undefined) ||
    "juasoh-inbox.auth.us-east-1.amazoncognito.com",
  clientId: (import.meta.env.VITE_INBOX_CLIENT_ID as string | undefined) || "4ih3u9vkomr3kk9eou0q6546d4",
};

export const SITE_DESCRIPTION =
  "Joshua Asoh is a platform engineer at The Hartford building ATLAS, a developer platform used by 4,000+ engineers: its CLI, desktop agent, VS Code extension, telemetry, and self-service onboarding.";

/**
 * Headline numbers. Each one is defined once, here, and every page reads it
 * from this list, so the site can never show two versions of the same figure.
 * `source` says where it comes from, for anyone checking.
 */
export const proofPoints = [
  { value: "144", label: "pull requests merged", context: "of mine, across 21 ATLAS platform repositories", plain: { label: "of my own changes added", context: "to the platform engineers use at The Hartford" }, source: "atlas-developer-platform", picture: "merged" },
  { value: "800+", label: "engineers supported", context: "by the GenAI documentation chatbot I built", plain: { label: "engineers helped", context: "by an AI assistant I built that answers questions about company guides" }, source: "documentation-chatbot", picture: "people" },
  { value: "1–2 hrs", label: "saved per lookup", context: "on internal documentation questions", plain: { label: "saved per question", context: "when someone needs an answer from company guides" }, source: "documentation-chatbot", picture: "time" },
  { value: "20,000+", label: "inventory items tracked", context: "in a real-time BSL2 lab inventory system", plain: { label: "lab supplies tracked", context: "by a system I built that keeps the count up to date" }, source: "lab-inventory-system", picture: "stock" },
] as const;

/** ATLAS platform-wide figures: the team's numbers, shown as context for Joshua's work. */
export const PLATFORM_FIGURES_AS_OF = "November 2026";
export const platformFigures = [
  { value: "4,000+", label: "engineers on the platform" },
  { value: "95,000+", label: "pipelines supported", plain: "automated software builds and releases set up" },
  { value: "13,000+", label: "repositories tracked", plain: "code projects tracked" },
  { value: "1,000+", label: "engineers adopted the tools in 90 days" },
] as const;


/** What Joshua built on ATLAS, grouped for the home page. Each links to the case study with detail. */
export const atlasWork = [
  {
    title: "CLI and desktop agent",
    plain: { title: "One-click setup", detail: "I helped build the part where you click a button on a website and your own computer does the setup." },
    detail: "CLI features, and the agent's bridge that lets a button on the platform site run a command on an engineer's own machine.",
    to: "/work/atlas-developer-platform#the-cli-and-the-desktop-agent",
  },
  {
    title: "VS Code extension",
    plain: { title: "Help inside the code editor", detail: "Features for an add-on to the program engineers write code in, and a guided tour for day one." },
    detail: "Extension features, and the day-one walkthrough that installs it and tours the editor.",
    to: "/work/atlas-developer-platform#the-vs-code-extension",
  },
  {
    title: "Self-service onboarding",
    plain: { title: "A smoother first week", detail: "Guided walkthroughs and narrated videos that let new engineers set themselves up without waiting on someone." },
    detail: "In-browser walkthroughs, Atlas Studio's narrated videos, Harness provisioning, and onboarding people through it, for the CEO-sponsored initiative.",
    to: "/work/self-service-onboarding",
  },
  {
    title: "Telemetry and quality",
    plain: { title: "Knowing what works", detail: "Dashboards that show how the tools are used, and automatic checks that catch problems before a release." },
    detail: "The OpenTelemetry pipeline behind the usage dashboards, cross-platform tests with an 80%+ coverage gate, and release checks.",
    to: "/work/atlas-developer-platform#telemetry-for-devops-intelligence",
  },
] as const;

/** The main menu: the career pages, kept short so it reads at a glance. */
export const NAV_PAGES = [
  { label: "About", to: "/about" },
  { label: "Work", to: "/work" },
  { label: "Projects", to: "/projects" },
  { label: "Experience", to: "/experience" },
  { label: "Contact", to: "/contact" },
] as const;

/**
 * Secondary pages, linked from the footer and the command palette instead of
 * the main menu. The small-business websites page lives here so the career
 * menu stays about the career.
 */
export const FOOTER_PAGES = [
  { label: "Notes", to: "/notes" },
  { label: "Changelog", to: "/projects/changelog" },
  { label: "Coding", to: "/coding" },
  { label: "Resume", to: "/resume" },
  { label: "Status", to: "/status" },
  { label: "Websites for small businesses", to: "/web-design" },
  { label: "Privacy", to: "/privacy" },
] as const;

/** The private admin page (messages, costs, analytics), behind Cognito login. */
export const ADMIN_PATH = "/inbox";

export const skillGroups = [
  {
    name: "Cloud and infrastructure",
    items: ["AWS (ECS, Lambda, S3, Bedrock)", "GCP", "Terraform", "Docker"],
  },
  {
    name: "CI/CD and developer experience",
    items: ["Harness", "GitHub Actions", "Jenkins", "Internal developer platforms", "IDE and CLI tooling"],
  },
  {
    name: "AI",
    items: ["RAG and agentic workflows", "Prompt and retrieval engineering", "Cursor AI"],
  },
  {
    name: "Languages and frameworks",
    items: ["Python", "Java", "Angular", "C/C++", "SQL", "VHDL"],
  },
  {
    name: "Also",
    items: ["SOLIDWORKS", "Raspberry Pi", "Circuit prototyping", "Agile/Scrum", "Team leadership"],
  },
];

export const education = [
  {
    degree: "M.S. Computer Information Technology",
    detail: "Central Connecticut State University (4+1 program), expected May 2027. 3.71 GPA.",
  },
  {
    degree: "B.S. Computer Engineering Technology",
    detail: "Central Connecticut State University, August 2023 – December 2025. 3.44 GPA, Dean's List three times. Vice President of IEEE, A.S.O Club, and FactSet Student Ambassador.",
  },
];

/** Cloud first, then the rest, newest first. `date` is free text ("In progress" is fine). */
export const certifications = [
  {
    name: "AWS Certified Cloud Practitioner",
    date: "In progress",
    description: "Studying for the AWS Cloud Practitioner exam: core AWS services, security, pricing, and support. Solutions Architect Associate is next.",
  },
  {
    name: "Terraform for the Absolute Beginners with Labs",
    date: "August 2025",
    description: "Udemy course covering Terraform fundamentals and hands-on infrastructure-as-code labs.",
  },
  {
    name: "BioLaunch Laboratory Operations",
    date: "February 2024",
    description: "Laboratory operations, safety protocols, and compliance for biotech environments.",
  },
  {
    name: "Electronics Technician Certification",
    date: "May 2023",
    description: "Electronic circuit analysis, troubleshooting, and repair techniques.",
  },
  {
    name: "SolidWorks Associate (CSWA)",
    date: "March 2021",
    description: "3D modeling, assembly design, and engineering drawings in SolidWorks.",
  },
  {
    name: "OSHA-10",
    date: "March 2019",
    description: "Occupational safety and health standards for general industry.",
  },
];
