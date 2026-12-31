/**
 * Explainer videos: roughly 30 seconds each, in the site's own look.
 *
 * This file is the only thing you edit to make one. Each video is a list of
 * scenes; `say` is the narration (and the captions), the rest is what's on
 * screen. `npm run videos -- <id>` turns it into an MP4, a poster image and a
 * captions file in public/explainers/. See docs/explainer-videos.md.
 *
 * A case study's video uses its slug as `id`, and its page picks it up
 * automatically. For any other page, render <ExplainerVideo id="…" />.
 *
 * Facts and figures must already be on the site (src/data/work.ts, site.ts),
 * and platform-wide figures stay labelled as the team's.
 */

/** "plain" is for anyone; "technical" is for engineers and hiring managers. */
export type Cut = "plain" | "technical";

export type Step = { label: string; detail?: string; /** Joshua's own work: drawn filled in cobalt. */ mine?: boolean };

/** In `title` and `heading`, *asterisks* mark the words to highlight. */
export type Scene = { say: string } & (
  | { kind: "title"; eyebrow: string; title: string }
  /** Loose cards that don't connect: use it for the problem. 3–6 items. */
  | { kind: "scatter"; heading: string; items: string[] }
  /** The same sort of cards wired into one hub: use it for the idea. 3–6 items. */
  | { kind: "gather"; heading: string; items: string[]; hub: string }
  /** Steps in order, with a signal running through them. 2–5 steps. */
  | { kind: "flow"; heading: string; steps: Step[] }
  /** One to three big numbers that count up. */
  | { kind: "stats"; heading: string; stats: { value: string; label: string }[]; note?: string }
  /** A short checklist. 2–4 points. */
  | { kind: "points"; heading: string; points: string[] }
  /** A question and an answer in a chat window, labelled as an example. */
  | { kind: "chat"; heading: string; question: string; answer: string }
  | { kind: "close"; line: string; url: string }
);

export type Explainer = {
  id: string;
  /** Used for the player's label and for search engines. */
  title: string;
  description: string;
  /** When the video was first published (YYYY-MM-DD). */
  published: string;
  cuts: { plain: Scene[]; technical?: Scene[] };
};

export const explainers: Explainer[] = [
  {
    id: "home",
    title: "What a platform engineer does",
    description: "What Joshua Asoh does as a platform engineer, explained in 30 seconds without the jargon.",
    published: "2026-12-30",
    cuts: {
      plain: [
        { kind: "title", eyebrow: "In 30 seconds", title: "What does a *platform engineer* do?", say: "Joshua Asoh is a platform engineer. So, what does that mean?" },
        {
          kind: "scatter",
          heading: "Building software takes *a lot of tools*",
          items: ["Setup guides", "Code editors", "Security checks", "Access requests", "Build systems", "Dashboards"],
          say: "Every app you use is made by software engineers. They can lose a lot of time to setup, and to tools that don't talk to each other.",
        },
        {
          kind: "gather",
          heading: "A platform puts them *in one place*",
          items: ["Setup", "Coding", "Security", "Access", "Builds", "Insights"],
          hub: "One platform",
          say: "A platform engineer builds the workshop they work in: one place, with the tools ready and the safety checks built in.",
        },
        {
          kind: "stats",
          heading: "At The Hartford, that's *ATLAS*",
          stats: [
            { value: "4,000+", label: "engineers on the platform (team figure)" },
            { value: "144", label: "of Joshua's own changes merged into it" },
          ],
          say: "At The Hartford, Joshua helps build ATLAS, a platform used by more than four thousand engineers.",
        },
        { kind: "close", line: "See *how it works*", url: "juasoh.com/work", say: "Each case study shows a piece of that work." },
      ],
    },
  },
  {
    id: "atlas-developer-platform",
    title: "ATLAS, the developer platform for 4,000+ engineers",
    description: "What ATLAS is, the problem it solves for The Hartford's engineers, and the parts Joshua Asoh helped build.",
    published: "2026-12-30",
    cuts: {
      plain: [
        { kind: "title", eyebrow: "The Hartford · 2026", title: "ATLAS: *one home* for 4,000+ engineers", say: "This is ATLAS, the platform software engineers use at The Hartford." },
        {
          kind: "scatter",
          heading: "Before: three places, *nothing connected*",
          items: ["Find it in a browser", "Install it from a wiki", "Run it in a terminal"],
          say: "Before it, engineers found a tool in one place, installed it from another, and ran it in a third.",
        },
        {
          kind: "gather",
          heading: "ATLAS brings it *together*",
          items: ["Setup", "Builds", "Company rules", "Usage insights", "AI tools", "Code editor"],
          hub: "ATLAS",
          say: "ATLAS puts setup, builds, company rules, and AI tools together.",
        },
        {
          kind: "flow",
          heading: "One click, and *your computer sets itself up*",
          steps: [
            { label: "Click a button", detail: "On the ATLAS site" },
            { label: "Desktop helper", detail: "Hears the click", mine: true },
            { label: "Your computer", detail: "Runs the setup", mine: true },
          ],
          say: "Joshua is one of its engineers. He worked on the part where you click a button on a website, and the setup runs on your own computer.",
        },
        {
          kind: "stats",
          heading: "How far it has *spread*",
          stats: [
            { value: "1,000+", label: "engineers in the first 90 days" },
            { value: "4,000+", label: "machines running it now" },
          ],
          note: "Team figures, November 2026",
          say: "The team's tools now run on more than four thousand machines.",
        },
        { kind: "close", line: "Read the *full case study*", url: "juasoh.com/work", say: "The full case study has the details." },
      ],
      technical: [
        { kind: "title", eyebrow: "ATLAS · Under the hood", title: "A CLI, a desktop agent, and *IDE extensions*", say: "ATLAS is The Hartford's developer platform: a CLI, a desktop agent, and IDE extensions." },
        {
          kind: "flow",
          heading: "The browser can run *native commands*",
          steps: [
            { label: "Platform site", detail: "A button" },
            { label: "Desktop agent", detail: "The bridge", mine: true },
            { label: "Platform CLI", detail: "Setup, builds, policy", mine: true },
          ],
          say: "The desktop agent lets a button on the platform site run a native command.",
        },
        {
          kind: "flow",
          heading: "Every tool reports *how it's used*",
          steps: [
            { label: "Events", detail: "CLI, agent, IDE", mine: true },
            { label: "OpenTelemetry", detail: "Collect", mine: true },
            { label: "EventBridge", detail: "Route", mine: true },
            { label: "DynamoDB", detail: "Store", mine: true },
            { label: "Dashboards", detail: "Usage" },
          ],
          say: "Events flow through OpenTelemetry and EventBridge into DynamoDB, which feeds the dashboards.",
        },
        {
          kind: "points",
          heading: "Changing it *safely*",
          points: ["Zero-downtime, dual-write DynamoDB key migration", "Cross-platform integration tests", "80%+ code-coverage threshold", "Release-readiness checks"],
          say: "Joshua led a zero-downtime key migration, and added cross-platform tests and release checks.",
        },
        {
          kind: "stats",
          heading: "Joshua's *share of the work*",
          stats: [
            { value: "144", label: "pull requests merged" },
            { value: "21", label: "repositories" },
          ],
          say: "That's a hundred and forty-four merged pull requests.",
        },
        { kind: "close", line: "Read the *full case study*", url: "juasoh.com/work", say: "The full case study has the details." },
      ],
    },
  },
  {
    id: "self-service-onboarding",
    title: "Making engineer onboarding self-service",
    description: "Why it took new engineers 40+ days to make their first change, and what Joshua Asoh built to help cut it down.",
    published: "2026-12-30",
    cuts: {
      plain: [
        { kind: "title", eyebrow: "The Hartford · 2026", title: "A new engineer's *first day*", say: "When a software engineer starts a new job, how long until they can do real work?" },
        {
          kind: "stats",
          heading: "It used to take *weeks*",
          stats: [{ value: "40+ days", label: "from hire date to first code change (team baseline)" }],
          say: "At The Hartford, it took more than forty days. Mostly, they were waiting on setup and permissions.",
        },
        {
          kind: "flow",
          heading: "The new path is *self-service*",
          steps: [
            { label: "Laptop arrives", detail: "Tools preinstalled" },
            { label: "Guided setup", detail: "Step by step", mine: true },
            { label: "Short videos", detail: "Watch, not read", mine: true },
            { label: "Project setup", detail: "Automated", mine: true },
            { label: "First build", detail: "One command" },
          ],
          say: "So the CEO sponsored a push to fix it. Joshua built guided setup, how-to videos, and automated project setup.",
        },
        {
          kind: "stats",
          heading: "Now a new laptop is *ready far sooner*",
          stats: [{ value: "Hours", label: "from unboxed to building software (team figure)" }],
          note: "The company-wide average is still catching up. Day one is the goal.",
          say: "On the new path, a laptop goes from unboxed to building software in hours. The goal is day one.",
        },
        { kind: "close", line: "Read the *full case study*", url: "juasoh.com/work", say: "The full case study has the details." },
      ],
      technical: [
        { kind: "title", eyebrow: "Onboarding · Under the hood", title: "Onboarding that runs *real setup*", say: "This is an onboarding path that starts in the browser, and sets up the engineer's own machine." },
        {
          kind: "flow",
          heading: "Stay in the browser *until you have to leave*",
          steps: [
            { label: "Walkthrough", detail: "In the browser", mine: true },
            { label: "Desktop agent", detail: "Runs the commands", mine: true },
            { label: "VS Code", detail: "Extension and tour", mine: true },
          ],
          say: "Walkthroughs run real setup through the desktop agent, then open VS Code, install the extension, and tour the editor.",
        },
        {
          kind: "flow",
          heading: "Videos are *built, not recorded*",
          steps: [
            { label: "Written guide", detail: "The source" },
            { label: "Atlas Studio", detail: "The pipeline", mine: true },
            { label: "Narrated video", detail: "4K / 8K", mine: true },
          ],
          say: "Atlas Studio turns written guides into narrated video. When a guide changes, its video is regenerated, not re-recorded.",
        },
        {
          kind: "points",
          heading: "Provisioning that's *safe to re-run*",
          points: ["Rerunnable project creation", "Access configuration", "Service-account reconciliation", "Smoke testing"],
          say: "And the Harness provisioning is safe to run twice, so a team's setup stays intact.",
        },
        { kind: "close", line: "Read the *full case study*", url: "juasoh.com/work", say: "The full case study has the details." },
      ],
    },
  },
  {
    id: "this-website",
    title: "How this website is built and run",
    description: "What happens behind juasoh.com when it changes and when someone sends a message.",
    published: "2026-12-30",
    cuts: {
      plain: [
        { kind: "title", eyebrow: "Personal project · 2026", title: "What's *behind* this website", say: "This website looks simple. Behind it is a small system, run the way a company would run one." },
        {
          kind: "flow",
          heading: "Every change is *checked first*",
          steps: [
            { label: "Make a change", mine: true },
            { label: "Test every page", mine: true },
            { label: "Scan for risks", mine: true },
            { label: "Go live", mine: true },
          ],
          say: "Every change is tested, page by page, and scanned for security problems before it goes live.",
        },
        {
          kind: "flow",
          heading: "When you *send a message*",
          steps: [
            { label: "You press send" },
            { label: "It's checked", detail: "For spam and errors", mine: true },
            { label: "It's saved", detail: "Before anything else", mine: true },
            { label: "It's emailed", detail: "To Joshua", mine: true },
          ],
          say: "When you send a message, it's checked, saved, and then emailed. So if the email fails, your message is still safe.",
        },
        {
          kind: "stats",
          heading: "Small enough to *run for pocket change*",
          stats: [{ value: "~$1", label: "estimated cloud cost per month" }],
          say: "And because it only runs when someone needs it, the cloud part costs about a dollar a month.",
        },
        { kind: "close", line: "Read the *full case study*", url: "juasoh.com/work", say: "The full case study has the details." },
      ],
      technical: [
        { kind: "title", eyebrow: "juasoh.com · Under the hood", title: "Static at the edge, *serverless* behind it", say: "This site is pre-rendered React on Cloudflare, with a serverless backend on AWS." },
        {
          kind: "flow",
          heading: "Pages are *built ahead of time*",
          steps: [
            { label: "React + Vite", detail: "Source", mine: true },
            { label: "Pre-render", detail: "HTML per route", mine: true },
            { label: "Cloudflare", detail: "Served at the edge", mine: true },
            { label: "Hydrate", detail: "In the browser", mine: true },
          ],
          say: "Every route is rendered to static HTML at build time, served from Cloudflare, and hydrated in the browser.",
        },
        {
          kind: "flow",
          heading: "The contact form is an *API*",
          steps: [
            { label: "API Gateway", detail: "CORS, throttling", mine: true },
            { label: "Lambda", detail: "Validate, score spam", mine: true },
            { label: "DynamoDB", detail: "Save first", mine: true },
            { label: "SES", detail: "Then email", mine: true },
          ],
          say: "The contact form posts to API Gateway. A Lambda validates the message, saves it to DynamoDB, then emails it through SES.",
        },
        {
          kind: "points",
          heading: "Shipped *like production*",
          points: ["All infrastructure in Terraform", "Tests and a Checkov scan on every change", "Short-lived credentials, no stored AWS keys", "Manual approval before AWS deploys"],
          say: "It's all in Terraform, tested and scanned on every change, and deployed with short-lived credentials.",
        },
        { kind: "close", line: "Read the *full case study*", url: "juasoh.com/work", say: "The full case study has the details." },
      ],
    },
  },
  {
    id: "documentation-chatbot",
    title: "A chatbot that answers from the documentation",
    description: "How a chatbot Joshua Asoh built as an intern saved engineers one to two hours per documentation question.",
    published: "2026-12-30",
    cuts: {
      plain: [
        { kind: "title", eyebrow: "The Hartford · 2025 internship", title: "What if you could *ask the manual*?", say: "Picture a company with thousands of pages of instructions, and you need one answer." },
        {
          kind: "stats",
          heading: "Finding it was *slow*",
          stats: [{ value: "1–2 hrs", label: "spent hunting for each answer" }],
          say: "Engineers at The Hartford were spending one to two hours tracking down each one.",
        },
        {
          kind: "chat",
          heading: "So Joshua built a way to *just ask*",
          question: "How do I set up a new project?",
          answer: "Here are the steps, taken from the setup guide…",
          say: "As an intern, Joshua built a chatbot. You ask in plain words. It finds the right pages, and writes the answer from them.",
        },
        {
          kind: "stats",
          heading: "What *changed*",
          stats: [
            { value: "800+", label: "engineers supported" },
            { value: "80%", label: "fewer documentation queries" },
          ],
          say: "It grew to support more than eight hundred engineers, and cut documentation queries by eighty percent.",
        },
        { kind: "close", line: "Read the *full case study*", url: "juasoh.com/work", say: "The full case study has the details." },
      ],
      technical: [
        { kind: "title", eyebrow: "Docs chatbot · Under the hood", title: "Retrieval first, *then generation*", say: "This is a retrieval-augmented chatbot, built on AWS Bedrock with Claude 3.5 Sonnet." },
        {
          kind: "flow",
          heading: "From messy docs to *a grounded answer*",
          steps: [
            { label: "Docs", detail: "Unstructured" },
            { label: "Process", detail: "Modular pipeline", mine: true },
            { label: "Retrieve", detail: "Relevant passages", mine: true },
            { label: "Generate", detail: "Claude on Bedrock", mine: true },
            { label: "Chat UI", detail: "Angular", mine: true },
          ],
          say: "A pipeline processes the unstructured documentation, retrieves the passages that matter, and the model answers from those.",
        },
        {
          kind: "points",
          heading: "What it *runs on*",
          points: ["ECS, Lambda, and S3", "Provisioned with Terraform", "Within AWS IAM and security policy", "Agentic workflows for retrieval"],
          say: "It runs on ECS, Lambda, and S3, all provisioned with Terraform, inside the company's security policy.",
        },
        {
          kind: "stats",
          heading: "What *changed*",
          stats: [
            { value: "1–2 hrs", label: "saved per lookup" },
            { value: "800+", label: "engineers supported" },
          ],
          say: "Lookups got one to two hours faster, for more than eight hundred engineers.",
        },
        { kind: "close", line: "Read the *full case study*", url: "juasoh.com/work", say: "The full case study has the details." },
      ],
    },
  },
  {
    id: "lab-inventory-system",
    title: "Real-time inventory for a research lab",
    description: "How a barcode-driven system Joshua Asoh led gave a research lab one live view of its samples and chemicals.",
    published: "2026-12-30",
    cuts: {
      plain: [
        { kind: "title", eyebrow: "Alexion-AstraZeneca · 2023", title: "Every sample, *accounted for*", say: "A research lab holds thousands of samples and chemicals. Knowing what's there is harder than it sounds." },
        {
          kind: "scatter",
          heading: "The answers were *spread out*",
          items: ["What do we have?", "How much is left?", "Where is it?"],
          say: "What do we have? How much is left? Where is it? Answering meant matching up spreadsheets by hand.",
        },
        {
          kind: "flow",
          heading: "Like a *store checkout*, for science",
          steps: [
            { label: "Scan a barcode", detail: "Sample or chemical" },
            { label: "Record updates", detail: "Right away", mine: true },
            { label: "Everyone sees it", detail: "One live list", mine: true },
          ],
          say: "Joshua led development of a system that works like a store checkout. Scan a barcode, and the inventory updates right away.",
        },
        {
          kind: "stats",
          heading: "One list to *trust*",
          stats: [
            { value: "1,600+", label: "biological samples" },
            { value: "20,000+", label: "chemical inventory items" },
          ],
          say: "The lab got one list to trust: sixteen hundred biological samples, and twenty thousand chemical items.",
        },
        { kind: "close", line: "Read the *full case study*", url: "juasoh.com/work", say: "The full case study has the details." },
      ],
      technical: [
        { kind: "title", eyebrow: "Lab inventory · Under the hood", title: "A real-time database, *keyed by barcode*", say: "This is a barcode-driven, real-time inventory system for a research lab, built in Python and Neptyne." },
        {
          kind: "flow",
          heading: "One scan, *one source of truth*",
          steps: [
            { label: "Barcode scan", detail: "Sample or compound" },
            { label: "Real-time database", detail: "Python + Neptyne", mine: true },
            { label: "Live view", detail: "Quantities and IDs", mine: true },
          ],
          say: "A scan updates the record in a real-time database, and the live inventory view follows.",
        },
        {
          kind: "points",
          heading: "What each record *holds*",
          points: ["Barcode", "Quantity", "Unique ID"],
          say: "Each record holds a barcode, a quantity, and a unique ID, so nobody reconciles spreadsheets by hand.",
        },
        {
          kind: "stats",
          heading: "The *scale*",
          stats: [
            { value: "1,600+", label: "biological samples" },
            { value: "20,000+", label: "BSL2 chemical inventory items" },
          ],
          say: "It handled sixteen hundred biological samples, and twenty thousand chemical inventory items.",
        },
        { kind: "close", line: "Read the *full case study*", url: "juasoh.com/work", say: "The full case study has the details." },
      ],
    },
  },
];

export const getExplainer = (id: string | undefined) => explainers.find((explainer) => explainer.id === id);

/** File name (without extension) of a cut in public/explainers/. */
export const explainerFile = (id: string, cut: Cut) => `${id}-${cut}`;

/** The narration as text, for the on-page transcript. */
export const transcript = (scenes: Scene[]) => scenes.map((scene) => scene.say);
