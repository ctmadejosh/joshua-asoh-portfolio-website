import type videos from "./videos.json";

/** Public write-ups of how each project works. A case study links to one, or its codeNote says why there's nothing public. */
const PROJECT_DOCS = "https://github.com/ctmadejosh/joshua-asoh-portfolio-website/blob/main/docs/projects";

export type VideoName = keyof typeof videos;

/**
 * Case studies. Per PROP-PR-6, team context, Joshua's own contribution, and
 * team outcomes are labelled separately. Platform-wide figures (4,000+
 * engineers, 95,000+ pipelines, 13,000+ repositories, 1,000+ in 90 days, the
 * 40+ day baseline) were confirmed by Joshua in November 2026 against the
 * team lead's published case studies, and are always labelled as team figures.
 */
export type CaseStudySection = {
  label:
    | "Team context"
    | "The problem"
    | "My contribution"
    | "What shipped"
    | "Outcome"
    | "Team outcome"
    | "Approach"
    | "Architecture"
    | "Data flow"
    | "Connecting accounts"
    | "Design system"
    | "Research"
    | "How it's made"
    | "Reliability"
    | "Security"
    | "Trade-offs"
    | "Next";
  title: string;
  body: string[];
  bullets?: string[];
  /** Show the technical video at the top of this section. */
  technicalVideo?: boolean;
};

export type CaseStudy = {
  slug: string;
  title: string;
  eyebrow: string;
  lede: string;
  role: string;
  period: string;
  /** When the case study went up on this site (YYYY-MM-DD), for /notes and the RSS feed. */
  published: string;
  stack: string[];
  facts: { value: string; label: string }[];
  /** Three-line summary shown above the full story. */
  tldr: { problem: string; did: string; result: string };
  /** Left-to-right flow for the case study's diagram. */
  flow: { label: string; detail?: string; mine?: boolean }[];
  flowNote?: string;
  /**
   * Names of the narrated videos in public/work/videos/, made by videos/render.mjs.
   * `overview` (about 30 s) sits under the header; `technical` goes in the
   * section marked `technicalVideo`.
   */
  videos?: { overview: VideoName; technical: VideoName };
  sections: CaseStudySection[];
  links?: { label: string; url: string }[];
  /** Shown under the links when the code itself can't be public: says why, so nobody has to wonder. */
  codeNote?: string;
};

export const caseStudies: CaseStudy[] = [
  {
    slug: "atlas-developer-platform",
    title: "Building ATLAS, the developer platform for 4,000+ engineers",
    eyebrow: "The Hartford · 2026",
    lede:
      "ATLAS puts onboarding, builds, policy, telemetry, and AI tooling for The Hartford's engineers in one place: a CLI, a desktop agent, and IDE extensions. I build across all three, plus the telemetry behind them.",
    role: "Platform Engineer, Tech & Ops Leadership Development Program",
    period: "January 2026 – present",
    published: "2026-11-12",
    stack: ["Platform CLI", "Desktop agent", "VS Code extension", "OpenTelemetry", "Amazon EventBridge", "DynamoDB", "Harness", "Integration testing"],
    facts: [
      { value: "4,000+", label: "Engineers on the platform (team figure)" },
      { value: "95,000+", label: "Pipelines the platform supports (team figure)" },
      { value: "144", label: "Of my pull requests merged, across 21 repositories" },
      { value: "80%+", label: "Coverage threshold on the tooling I test" },
    ],
    tldr: {
      problem: "A new engineer's tools were found in a browser, installed from a wiki, and run in a terminal, and nothing connected the three.",
      did: "Built CLI features, the desktop agent's bridge to the platform site, VS Code extension features, and telemetry, and put cross-platform tests and release checks around them.",
      result: "The team's unified CLI, desktop app, and IDE extensions reached 1,000+ engineers in 90 days; the CLI now runs on 4,000+ machines.",
    },
    flow: [
      { label: "Platform site", detail: "Where engineers start" },
      { label: "Desktop agent", detail: "Runs native commands from the site", mine: true },
      { label: "Platform CLI", detail: "Setup, builds, policy", mine: true },
      { label: "VS Code extension", detail: "The platform in the editor", mine: true },
      { label: "Telemetry", detail: "OpenTelemetry → EventBridge → DynamoDB", mine: true },
    ],
    flowNote: "Highlighted parts are ones I wrote code for; ATLAS as a whole is the platform team's work.",
    links: [{ label: "The platform team lead's public ATLAS case study", url: "https://brignano.io/work/atlas-developer-platform" }],
    codeNote: "The code and internal documentation belong to The Hartford, so I can't link to them.",
    sections: [
      {
        label: "Team context",
        title: "One platform team, one platform",
        body: [
          "I'm on The Hartford's developer platform team as part of the Technology & Operations Leadership Development Program. The team's technical lead sets the direction for ATLAS; I'm one of the engineers building it.",
          "As of November 2026, the platform serves 4,000+ engineers, on its way to the full 8,000-engineer organization, supports 95,000+ pipelines, and tracks 13,000+ repositories. Those are the platform's numbers, not mine alone; the sections below are the parts I built.",
        ],
      },
      {
        label: "The problem",
        title: "Three tools that didn't know about each other",
        body: [
          "Before ATLAS, an engineer's tooling was discovered in a browser, installed from a wiki, and run in a terminal, and nothing connected the three. Every team's pipelines had their own templates, so one change had to be repeated across thousands of them.",
        ],
      },
      {
        label: "My contribution",
        title: "The CLI and the desktop agent",
        body: ["The CLI is the core of ATLAS, and the desktop agent is what lets the platform's website reach it."],
        bullets: [
          "Built features in the platform's command-line tool (the HIG CLI), now in use on 4,000+ machines (platform figure, November 2026).",
          "Worked on the desktop agent's bridge to the platform site: a button on the site runs a native command on the engineer's own machine, which is what makes the in-browser onboarding possible.",
          "Fixed bugs and hardened both after rollout.",
        ],
      },
      {
        label: "My contribution",
        title: "The VS Code extension",
        body: ["The extension brings the platform into the editor engineers already use."],
        bullets: [
          "Built features in the platform's VS Code extension.",
          "Built the day-one walkthrough that opens VS Code, installs the extension, and tours the parts of the editor that matter on the first day.",
        ],
      },
      {
        label: "My contribution",
        title: "Telemetry for the platform's DevOps analytics",
        bullets: [
          "Led a zero-downtime, dual-write DynamoDB key migration across the DevOps analytics API (DevOps Intelligence) and its data ingestion.",
          "Shipped pipeline-query and guide deep-link capabilities.",
        ],
        body: [
          "The platform has been instrumented since day one, so the team can see how its tools are used. I worked on the telemetry pipeline behind that: events from the CLI, IDE extensions, and desktop agent flow through OpenTelemetry and Amazon EventBridge into DynamoDB, which feeds the usage dashboards.",
        ],
      },
      {
        label: "My contribution",
        title: "Tests and releases",
        body: ["Across 21 repositories I authored 214 pull requests, 144 of them merged."],
        bullets: [
          "Cross-platform integration tests and an 80%+ code-coverage threshold for the shared developer tooling.",
          "Release-readiness checks, so the CLI, agent, and extension ship in step.",
          "Build-farm smoke testing in Harness, so platform changes are checked before engineers depend on them.",
        ],
      },
      {
        label: "Team outcome",
        title: "How it was adopted",
        body: [
          "The unified CLI, desktop app, and IDE extensions reached 1,000+ active engineers in their first 90 days. The desktop agent reached the same number in a day, because it shipped to everyone who already had the CLI.",
        ],
      },
    ],
  },
  {
    slug: "self-service-onboarding",
    title: "The CEO-sponsored push to make onboarding self-service",
    eyebrow: "The Hartford · 2026",
    lede:
      "A CEO-sponsored initiative to cut the time from an engineer's hire date to their first commit. I built parts of the day-one path, turned its guides into narrated videos, and onboarded people through it.",
    role: "Platform Engineer, Tech & Ops Leadership Development Program",
    period: "2026",
    published: "2026-11-12",
    stack: ["Platform CLI", "Desktop agent", "VS Code", "Harness", "Generative AI", "Atlas Studio"],
    facts: [
      { value: "40+ days", label: "Hire to first commit, before (team baseline)" },
      { value: "Hours", label: "A machine, unboxed to building, on the platform path (team figure)" },
      { value: "CEO", label: "Sponsor" },
    ],
    tldr: {
      problem: "It took a new engineer 40+ days from hire to first commit, mostly waiting on setup and access that only experienced people knew to ask for.",
      did: "Built in-browser onboarding walkthroughs, the VS Code walkthrough, Harness provisioning workflows, and Atlas Studio's narrated videos, then onboarded associates, interns, and engineers through it.",
      result: "On the platform path, a new machine goes from unboxed to building in hours. The first-day goal is the initiative's target; the enterprise measure is still catching up.",
    },
    flow: [
      { label: "Laptop arrives", detail: "CLI and agent preinstalled" },
      { label: "Walkthroughs", detail: "Setup in the browser", mine: true },
      { label: "Narrated videos", detail: "Atlas Studio", mine: true },
      { label: "Provisioning", detail: "Harness workflows", mine: true },
      { label: "First build", detail: "One command, any project" },
    ],
    flowNote: "Highlighted steps are ones I built; the initiative is the platform team's.",
    links: [{ label: "The platform team lead's public onboarding case study", url: "https://brignano.io/work/self-service-developer-onboarding" }],
    codeNote: "The code and internal documentation belong to The Hartford, so I can't link to them.",
    sections: [
      {
        label: "Team context",
        title: "Why it reached the CEO",
        body: [
          "The time from hire date to first commit was 40+ days, and almost none of it was learning the codebase: it was laptop imaging, software access, and permission requests that each had their own approver. The figure came up in an operating review, and the CEO made bringing it down a sponsored initiative. ATLAS is how the platform team delivers on it.",
        ],
      },
      {
        label: "My contribution",
        title: "The day-one walkthroughs",
        body: [
          "The design rule is that onboarding stays in the browser until it has to leave. I built walkthroughs that run real setup on the engineer's own machine through the desktop agent, and the one that opens VS Code, installs the platform extension, and tours the editor.",
        ],
      },
      {
        label: "My contribution",
        title: "Atlas Studio: walkthroughs as narrated video",
        body: [
          "Some people learn faster by watching. I built Atlas Studio, a developer-tooling pipeline that turns written guide content into narrated 4K/8K walkthrough videos, with automated production and adaptive audio, so when a guide changes its video can be regenerated instead of re-recorded.",
        ],
      },
      {
        label: "My contribution",
        title: "Provisioning that is safe to re-run",
        body: [
          "I engineered and hardened Harness project provisioning and onboarding: rerunnable project creation, smoke testing, access configuration, and service-account reconciliation, so that running a workflow again leaves a team's setup intact.",
        ],
      },
      {
        label: "My contribution",
        title: "Onboarding people through it",
        body: [
          "I led technical enablement and onboarding for associates, interns, and engineers going through the new path, and fed what tripped them up back into the walkthroughs.",
        ],
      },
      {
        label: "My contribution",
        title: "Leading the Guides implementation (side project)",
        body: [
          "Alongside my role, since August 2026, I've been leading the implementation of browser-based Guides as a side project: interactive, step-by-step guides that help engineers learn workflows and complete setup as part of self-service onboarding. The onboarding platform itself is the team's.",
        ],
      },
      {
        label: "Team outcome",
        title: "What the numbers mean",
        body: [
          "The \"hours\" figure is what the platform path delivers on a single machine, from unboxed to building. The initiative is judged on hire date to first commit, a cumulative enterprise average that moves slowly and hasn't caught up yet; the first-day goal is a target, not a result.",
        ],
      },
    ],
  },
  {
    slug: "this-website",
    title: "This website: built and run like a production service",
    eyebrow: "Personal project · 2026",
    lede:
      "juasoh.com is a pre-rendered React site on Cloudflare, with a serverless contact backend on AWS defined in Terraform, CI/CD in GitHub Actions, and analytics that show where visitors come from.",
    role: "Designer and engineer (solo)",
    period: "2026 – present",
    published: "2026-11-14",
    stack: [
      "React 18",
      "TypeScript",
      "Vite",
      "Tailwind CSS",
      "Cloudflare Workers",
      "AWS Lambda",
      "API Gateway",
      "DynamoDB",
      "SES",
      "Terraform",
      "GitHub Actions",
      "Checkov",
      "Playwright",
      "Google Analytics 4",
    ],
    facts: [
      { value: "30+", label: "Pages pre-rendered to static HTML on every build" },
      { value: "90", label: "Unit tests on the backend (December 2026)" },
      { value: "0", label: "Failed Checkov security checks (238 passed, December 2026)" },
      { value: "~$1", label: "Estimated AWS cost per month" },
    ],
    tldr: {
      problem: "A portfolio should show how I build, not just say it: fast and findable pages, a contact form that works, and infrastructure I can explain line by line.",
      did: "Built the site in React and TypeScript, pre-rendered for SEO and deployed to Cloudflare from GitHub, and wrote a serverless AWS contact backend in Terraform with a tested CI/CD pipeline.",
      result: "Every page ships as real HTML with structured data. The contact backend's code, tests, and security scans run on every change; the backend runs on AWS at aws.juasoh.com.",
    },
    flow: [
      { label: "GitHub", detail: "Pull request" },
      { label: "GitHub Actions", detail: "Tests, Terraform, Checkov", mine: true },
      { label: "Cloudflare Workers", detail: "Pre-rendered site", mine: true },
      { label: "API Gateway + Lambda", detail: "Contact API (AWS)", mine: true },
      { label: "DynamoDB + SES", detail: "Save, then email", mine: true },
    ],
    flowNote: "The site deploys from main to Cloudflare; the AWS contact stack deploys through GitHub Actions after a manual approval.",
    links: [
      { label: "Source code on GitHub", url: "https://github.com/ctmadejosh/joshua-asoh-portfolio-website" },
      { label: "How the whole site works, end to end", url: "https://github.com/ctmadejosh/joshua-asoh-portfolio-website/blob/main/docs/ARCHITECTURE.md" },
      { label: "How the AWS contact backend works", url: "https://github.com/ctmadejosh/joshua-asoh-portfolio-website/blob/main/docs/aws/contact-backend.md" },
    ],
    sections: [
      {
        label: "The problem",
        title: "A portfolio that proves the work",
        body: [
          "My earlier site was a single page with a contact form that never actually sent: its email service was misconfigured. I wanted the site itself to show the platform and DevOps practices I use at work.",
        ],
      },
      {
        label: "Approach",
        title: "The front end",
        body: ["React 18 and TypeScript, built with Vite and styled with Tailwind CSS, with light and dark themes."],
        bullets: [
          "Every route is pre-rendered to static HTML at build time and hydrated in the browser, so search engines and link previews see real content.",
          "Per-page titles, canonical URLs, Open Graph cards, JSON-LD structured data, a generated sitemap, and IndexNow submissions to Bing.",
          "Accessible by keyboard and screen reader, with content that stays visible without JavaScript or with reduced motion.",
        ],
      },
      {
        label: "Approach",
        title: "Hosting and delivery",
        body: [
          "Cloudflare Workers serves the static build. Every pull request gets its own preview URL, and merging to main deploys to juasoh.com in about a minute.",
        ],
      },
      {
        label: "My contribution",
        title: "A serverless contact backend on AWS",
        body: [
          "The contact form posts to an API at aws.juasoh.com: API Gateway, then a Python Lambda that validates the message, saves it to DynamoDB, and emails it through SES. CloudWatch alarms and a budget alert watch it. All of it is defined in Terraform.",
        ],
        bullets: [
          "Least-privilege IAM: the function can write to one table and send from verified addresses, nothing else.",
          "Throttling, a honeypot, and input validation instead of a login, because it's a public form.",
          "Remote Terraform state in S3 with locking, and pinned provider versions.",
        ],
      },
      {
        label: "My contribution",
        title: "CI/CD and security",
        body: [
          "GitHub Actions runs the unit tests, Terraform format and validation, and a Checkov security scan on every change, and posts the Terraform plan on pull requests. Deploys use OIDC, so no AWS keys are stored anywhere, and need a manual approval.",
        ],
      },
      {
        label: "Trade-offs",
        title: "What I chose, and what it cost",
        body: ["Every choice here gave something up. These are the ones I'd expect to be asked about."],
        bullets: [
          "Pre-rendered pages over server rendering: the content only changes when I deploy, so rendering per visit would add cost and ways to fail for the same HTML. The cost is that every wording change needs a deploy.",
          "Two clouds over one: Cloudflare serves the pages for free, and AWS is where I wanted hands-on depth. That's two sets of tools to look after, but the pages stay up if AWS goes down.",
          "DynamoDB over Postgres: the form only adds, lists and deletes messages, and the table costs almost nothing while idle. If I needed to join or search the data, I'd choose differently.",
          "No queue: messages are saved before they're emailed, so a failed email loses nothing. At higher volume I'd put SQS in between so failures retry themselves.",
          "A low request limit on the API: a flood of traffic can't run up the bill, but real visitors would get the email fallback during one.",
        ],
      },
      {
        label: "Outcome",
        title: "Where it stands",
        body: [
          "The site is live. The contact backend passes its tests and scans in CI, and it now runs on AWS at aws.juasoh.com, deployed through the approval-gated pipeline. If the API is ever unreachable, the form falls back to opening the visitor's email app, so no message is lost.",
        ],
      },
    ],
  },
  {
    slug: "video-editing-workflow",
    title: "Josh's Edits: a video workflow where the edit is code",
    eyebrow: "Personal project · 2026",
    lede:
      "I film parties, trips and my cat. This is how raw clips become finished vertical videos: scripts that cut them, a design system that keeps them consistent, Claude as the editor I direct, and a site that delivers them to a phone.",
    role: "Creative direction, requirements and review; Claude wrote the code",
    period: "November 2026 – present",
    published: "2026-12-31",
    videos: { overview: "edits-site-overview", technical: "edits-site-technical" },
    stack: ["Python", "FFmpeg", "faster-whisper", "Pillow", "OpenCV", "NumPy", "Cloudflare Workers", "R2", "JavaScript", "Claude"],
    facts: [
      { value: "9", label: "Finished edits on the site, from two parties (December 2026)" },
      { value: "20–35 s", label: "Target for arrival videos; my first ran 80" },
      { value: "3", label: "Points where nothing moves on without my yes" },
      { value: "0", label: "Original clips changed" },
    ],
    tldr: {
      problem: "My clips were spread across a phone, iCloud, OneDrive and two computers, and a finished video sat on a computer when I post from my phone.",
      did: "Directed an editing workflow with Claude: scripted cuts with Python and FFmpeg, one written style, an automatic quality check, and a site to watch and save each version.",
      result: "Nine finished edits from two parties in one place, and a repeatable process that starts from what I've already asked for.",
    },
    flow: [
      { label: "Raw clips", detail: "Phone, DJI camera, iCloud, OneDrive" },
      { label: "Edit scripts", detail: "Python drives FFmpeg", mine: true },
      { label: "Automatic check", detail: "Black frames, freezes, sound", mine: true },
      { label: "My review", detail: "Notes, then another cut", mine: true },
      { label: "Edits site", detail: "Cloudflare Worker and R2", mine: true },
    ],
    flowNote: "I set the direction, the style and the rules. Claude wrote the scripts and the site's code.",
    links: [{ label: "How it works, on GitHub", url: `${PROJECT_DOCS}/video-editing-workflow.md` }],
    codeNote: "The code is in a private project for now. The document on GitHub explains how it's built.",
    sections: [
      {
        label: "The problem",
        title: "Good footage in too many places",
        body: [
          "The first project was a Friendsgiving party: 15 party clips on a laptop and 21 clips of people arriving on my phone. Just getting them into one folder took a few tries. Then each finished video had to get back to the phone, because that's where I post from.",
        ],
      },
      {
        label: "Data flow",
        title: "Where a clip goes",
        technicalVideo: true,
        body: [
          "Footage starts on my phone or a DJI camera and syncs through iCloud and OneDrive. Much of the library exists only in the cloud, so an edit downloads just the clips it needs instead of the whole library.",
          "Every edit works on copies. The scripts write new files to an output folder and leave the originals alone. File dates in a synced folder are often the sync date, so the real time comes from the metadata inside each clip. That matters, because the time is printed on screen.",
        ],
      },
      {
        label: "How it's made",
        title: "The edit is a script",
        body: [
          "There's no timeline to drag. A Python file holds the shot list (which file, which second, how to crop it, what the text says) and calls FFmpeg to build it. Changing one shot means changing one line and rendering that part again.",
        ],
        bullets: [
          "FFmpeg cuts, crops sideways clips to vertical, converts HDR footage to standard color, joins the parts and evens out the sound.",
          "faster-whisper turns speech into text on my own computer, to find the good lines and write captions.",
          "Pillow draws the time stamps and names. OpenCV and NumPy build photo grids and zooms.",
          "For music-led videos, cut points are calculated from the song's tempo, so they land on the beat.",
          "PowerShell's part was small: installing FFmpeg on Windows.",
        ],
      },
      {
        label: "Design system",
        title: "One look for every video",
        body: [
          "A written style guide works like a design system for a website: fixed parts, with only the content changing. The signature is a gold time stamp showing the clip's real time, with a short white line under it.",
        ],
        bullets: [
          "Type: JetBrains Mono for times, Plus Jakarta Sans for everything else.",
          "Color: gold for time, white for names and speech, blue for small labels, navy for cards.",
          "Structure: a hook on the first frame that's done by 2.5 seconds, hard cuts, and a closing card that names the next video.",
          "Series: arrivals, outings, dances and the cat each have a set length and a set kind of opening.",
        ],
      },
      {
        label: "Research",
        title: "What TikTok changed",
        body: [
          "Before the style was written, Claude studied popular party arrival videos on TikTok. The three it compared ran 18, 34 and 36 seconds, gave each person roughly 2.5 to 5 seconds, and two of them put the party's start time on screen at the start. Mine ran 80 seconds and never gave a start time.",
          "Time per person was estimated from sampled frames, and three videos is a small sample, so I treat the targets as a starting point. Trending sounds go stale in days, so they're checked again for each video.",
        ],
        bullets: [
          "Arrival videos now aim for 20 to 35 seconds, with 2.5 to 4 seconds per person.",
          "My own reel's numbers showed that most views came from people who don't follow me, so every video now ends by asking for the follow.",
          "Each video can be exported with royalty-free music or with natural sound only, so I can add a trending song in the app.",
        ],
      },
      {
        label: "My contribution",
        title: "How I work with Claude",
        body: [
          "I treat Claude as an editor on my team. I decide what the video is about, who's in it and what's funny. Claude proposes a plan, writes the scripts and renders a cut. I watch it and send notes, often by voice from my phone.",
          "Three points need my approval: the plan, the finished cut, and the post itself. A new cut needs a new approval. My standing notes are saved, so I don't repeat them for the next video.",
        ],
        bullets: [
          "Real notes from the first project: sound out of step with the picture, names missing from captions, and a different closing photo. The sound problem took two rounds, because the first fix missed a bug that cut the audio short.",
          "A script now checks each file before I see it: vertical and full resolution, no black gaps, no frozen picture, no silent gaps, sensible loudness, no clipping.",
          "It can't judge a story or spot a misspelled name. That's still my job.",
        ],
      },
      {
        label: "Architecture",
        title: "The site that delivers the videos",
        body: [
          "Finished edits go to a small site: one Cloudflare Worker in front of R2 storage. There's no database. The library is one JSON file, which is enough for a few dozen videos.",
        ],
        bullets: [
          "Uploads go in 16 MB parts, and a part that fails is retried without starting over.",
          "Publishing needs a pass that expires after an hour. Only a hash of it is stored.",
          "The library file is saved only if nobody else changed it since it was read. If someone did, the change is applied again to the newer copy.",
          "Uploading the same name again adds a version, and older versions stay available.",
        ],
      },
      {
        label: "Trade-offs",
        title: "What I chose, and what it cost",
        body: ["These choices fit a few dozen videos made by one person. They wouldn't all fit a studio."],
        bullets: [
          "A script over an editing timeline: an edit is easy to repeat and change, but slower for a one-off creative experiment.",
          "One JSON file over a database: simple and cheap, but wrong for thousands of videos or many editors.",
          "Working on copies: the originals can't be damaged, but each edit takes extra storage and time.",
        ],
      },
      {
        label: "Outcome",
        title: "Where it stands",
        body: [
          "Two parties are finished and on the site, and the process carries over: the second party reused the first one's format. My social planner can already pull in a finished edit. The next step is posting one through it for real.",
        ],
      },
    ],
  },
  {
    slug: "social-planner",
    title: "A social planner that never posts twice",
    eyebrow: "Personal project · 2026",
    lede:
      "My own version of a social media scheduler: write a post once, schedule it for Instagram, Threads, LinkedIn and TikTok, and see stats, comments and messages in one place. The hard part is publishing safely when a network doesn't answer.",
    role: "Requirements, design rules and review; Claude wrote the code and tests",
    period: "December 2026 – present",
    published: "2026-12-31",
    videos: { overview: "social-planner-overview", technical: "social-planner-technical" },
    stack: ["JavaScript", "Cloudflare Workers", "D1 (SQLite)", "R2", "Cron Triggers", "OAuth", "Web Push", "Miniflare", "Claude"],
    facts: [
      { value: "4", label: "Networks, each with its own rules" },
      { value: "120", label: "Automated checks against simulated networks" },
      { value: "1 min", label: "Between scheduler runs" },
      { value: "5 min", label: "Head start on uploads, so posts go out on time" },
    ],
    tldr: {
      problem: "Posting one video to four networks means four apps, four sets of rules, and four places to check stats and replies.",
      did: "Specified a private planner and the rules it must keep, then directed Claude to build it: one Cloudflare Worker, a SQL database, file storage, and a scheduler that runs every minute.",
      result: "It's deployed and passes 120 checks against simulated networks. It hasn't posted to a real account yet; connecting those is next.",
    },
    flow: [
      { label: "Planner page", detail: "Write once, pick a time", mine: true },
      { label: "Worker", detail: "API and scheduler", mine: true },
      { label: "D1 + R2", detail: "Posts and media", mine: true },
      { label: "Networks", detail: "Instagram, Threads, LinkedIn, TikTok" },
    ],
    flowNote: "I set the requirements and the rules. Claude wrote the code and tests.",
    links: [{ label: "How it works, on GitHub", url: `${PROJECT_DOCS}/social-planner.md` }],
    codeNote: "The code is in a private project for now. The document on GitHub explains how it's built.",
    sections: [
      {
        label: "The problem",
        title: "Four apps for one video",
        body: [
          "Each network has its own caption limit, its own upload process and its own inbox. Tools like Metricool already bring them together. I wanted my own version, limited to the four networks I use, that I can explain line by line.",
        ],
      },
      {
        label: "How it's made",
        title: "One Worker, two jobs",
        technicalVideo: true,
        body: [
          "A single Cloudflare Worker answers web requests, and a timer wakes it every minute to publish anything that's due. Posts, accounts, stats and messages live in D1, a SQL database. Photos and videos live in R2 storage. There's no framework, and nothing from npm runs in production.",
          "I chose this over a server because it's one person's small job, run every minute. The cost is strict limits on each run, and those limits shaped the rest of the design.",
        ],
      },
      {
        label: "Data flow",
        title: "From my phone to a network",
        body: [
          "The browser cuts a video into 10 MB parts and sends them through the Worker into storage. A part that fails is tried up to three times.",
          "Saving a post writes one row for the content and one row for each network. Every network row has its own status, error and retry count, so if LinkedIn fails, Instagram isn't affected and only LinkedIn is retried.",
        ],
      },
      {
        label: "Approach",
        title: "Publishing as a state machine",
        body: [
          "Networks need time to process a video, and a Worker shouldn't wait around for that. So each network row moves through states: waiting, working, publishing, posted. Every minute the scheduler does a small amount of work, saves its progress and stops. The next run carries on from there.",
          "Preparation starts five minutes early, so the slow part is usually done by the post time.",
        ],
        bullets: [
          "The database table is the queue. Posts have to be edited, cancelled and shown on a calendar, so they'd be in a table anyway.",
          "Background jobs such as stats and comments run one at a time, most overdue first, because the free plan allows 50 outside requests per run.",
        ],
      },
      {
        label: "Reliability",
        title: "Never post twice",
        body: [
          "This is the rule I cared about most. Two scheduler runs can overlap, and a run can stop at any point, so three things protect a post.",
        ],
        bullets: [
          "A lock: one SQL statement checks the lock and takes it, so only one run gets the row.",
          "A fencing token: every later write must match that lock's value, so a slow run can't overwrite a newer one.",
          "A last claim: just before publishing, the row is claimed only if the lock still holds and I haven't pulled the post back.",
          "If a network times out after that, the post might be live. It's marked unsure, I'm notified, and it's never resent on its own.",
          "Engineers call this at-most-once delivery. I'd rather fix a missed post than explain a duplicate.",
        ],
      },
      {
        label: "Connecting accounts",
        title: "How my accounts connect without sharing a password",
        body: [
          "The planner never asks for my Instagram, Threads, LinkedIn or TikTok password. It uses OAuth, the same idea as a \"Sign in with Google\" button: I sign in on the network's own page and approve a list of permissions, and the network gives the planner a pass, called a token.",
          "Each network needs a free developer app first, which tells it who is asking. I create one per network and save its ID and secret in the planner, where they're encrypted.",
        ],
        bullets: [
          "I tap Connect. The planner adds a random one-time value to the request and sends me to the network.",
          "I approve, and the network sends me back with a short-lived code. If the one-time value doesn't match, the planner stops there.",
          "The server trades the code for a token, encrypts it and saves it. The token never reaches the browser.",
          "Instagram and Threads tokens renew up to ten days early, and TikTok's renews when it's needed. LinkedIn's can't, so I get a reminder to sign in again.",
          "Disconnect deletes the saved token. I can also remove the planner from the network's own settings.",
        ],
      },
      {
        label: "Security",
        title: "Keeping accounts safe",
        body: ["The planner will hold keys to my social accounts, so those got the most care."],
        bullets: [
          "Account tokens are encrypted with AES-256-GCM. The key is a Cloudflare secret, kept out of the database and the code.",
          "The password is stored only as a salted PBKDF2 hash, and sign-in attempts are limited.",
          "Claude can add drafts and nothing more. The server blocks it from scheduling or posting.",
        ],
      },
      {
        label: "Trade-offs",
        title: "What I chose, and what it cost",
        body: ["The rule about never posting twice decided most of these."],
        bullets: [
          "A missed post over a duplicate: when a network doesn't answer, the planner stops and asks me. I sometimes have to check by hand.",
          "A database table over a queue service: posts have to be edited, cancelled and shown on a calendar, so they'd be in a table anyway. The cost is writing the locking myself.",
          "A one-minute timer over an always-on server: there's no server to run, but each run has strict limits, so the work is split into small steps.",
          "Simulated networks in the tests: I can replay failures that are hard to cause for real, but it can't prove the real networks follow their documentation.",
        ],
      },
      {
        label: "Outcome",
        title: "Tested by breaking it",
        body: [
          "120 automated checks run the real Worker on my side with every network replaced by a stand-in. They replay the bad days: a network that never answers, overlapping runs, a crash in the middle of publishing, and a post pulled back at the last second.",
          "What they can't prove is that the real networks behave the way their documentation says.",
        ],
      },
      {
        label: "Next",
        title: "What's still open",
        body: ["The planner is live but not finished. These are the known gaps."],
        bullets: [
          "Connect real accounts, starting with Instagram.",
          "TikTok's rules reject apps made for personal use, so the fallback is a reminder on my phone.",
          "LinkedIn gives personal apps no stats or inbox.",
          "The tests run by hand before each deploy. They should run automatically.",
        ],
      },
    ],
  },
  {
    slug: "muta-igbo",
    title: "Mụta Igbo: learn the phrases you'd actually say today",
    eyebrow: "Personal project · 2026",
    lede:
      "An app for English speakers learning Igbo, a language of southeastern Nigeria. It teaches phrases by the time of day, shows how to say them, and has a translator for anything it doesn't cover.",
    role: "Idea, direction and review; built with Claude",
    period: "November 2026 – present",
    published: "2026-12-31",
    stack: ["JavaScript", "HTML/CSS", "Cloudflare Workers", "Workers AI", "localStorage", "Claude"],
    facts: [
      { value: "120+", label: "Words and phrases built in" },
      { value: "8", label: "Units, from greetings to verbs" },
      { value: "5", label: "Moments of the day, each with its own phrases" },
      { value: "2", label: "AI models. If the first fails, the second answers" },
    ],
    tldr: {
      problem: "Word lists teach vocabulary, but not when to use it, how to say it, or how to answer when someone says it to you.",
      did: "Directed an app that ties each phrase to a moment, spells out its sounds, shows a typical reply, and brings back what you forget.",
      result: "It works in any browser with no account. New translations can be saved straight into your flashcards.",
    },
    flow: [
      { label: "Today", detail: "Phrases for right now", mine: true },
      { label: "Say it", detail: "Sounds, beat by beat", mine: true },
      { label: "Practice", detail: "Flashcards and quizzes", mine: true },
      { label: "Ask", detail: "Translate anything short", mine: true },
      { label: "Keep it", detail: "Saved to your phrases", mine: true },
    ],
    flowNote: "I set the direction. Claude wrote the code and drafted the lessons.",
    links: [
      { label: "Open the app", url: "https://igbo.juasoh.com" },
      { label: "How the app works, on GitHub", url: `${PROJECT_DOCS}/muta-igbo.md` },
    ],
    codeNote: "The app's code isn't in a public repository yet. The document on GitHub explains how it's built.",
    sections: [
      {
        label: "The problem",
        title: "Knowing a word isn't knowing when to say it",
        body: [
          "You can memorize \"good morning\" and still freeze when someone says it to you. The useful part is the exchange: what they say, what you say back, and when it comes up.",
          "Igbo adds something English speakers aren't used to. Letters like ị, ọ and ụ are different sounds from i, o and u, and pitch can change what a word means.",
        ],
      },
      {
        label: "Approach",
        title: "Start with your day",
        body: [
          "The Today screen offers phrases for morning, meals, the afternoon, the evening or any time. Each says when to use it, such as \"when someone calls you\", and many show the usual reply.",
        ],
        bullets: [
          "Every phrase is broken into syllables and respelled for an English reader, with notes on the sounds that trip people up.",
          "Flashcards come back after 1, 3, 7, 16 and then 35 days, so the ones you know take less of your time.",
          "Buttons for the special letters sit under the search box, because most keyboards don't have them.",
        ],
      },
      {
        label: "How it's made",
        title: "The app sounds out words by rule",
        body: [
          "The pronunciation guide isn't typed in by hand. A short piece of code splits a word into syllables, treats pairs like \"gb\" and \"kp\" as one sound, and respells each beat. So a phrase you just translated gets the same guide as a built-in one.",
        ],
      },
      {
        label: "Data flow",
        title: "What happens when you translate",
        body: [
          "The text goes to a small program on Cloudflare, which asks an AI model for the translation, the word-for-word meaning, a tip and a likely reply, all in a fixed format.",
        ],
        bullets: [
          "If the first model fails or answers in the wrong format, a second one tries.",
          "A phrase that was asked before is usually answered from a saved copy, kept for up to 30 days, so it's faster and costs nothing.",
          "Requests are short and limited per minute. If the free daily allowance runs out, the app says so plainly.",
        ],
      },
      {
        label: "Security",
        title: "Your progress stays with you",
        body: [
          "Your streak, cards and saved phrases live in your own browser. There's no account and no database. The trade-off is that progress doesn't follow you to another device.",
        ],
      },
      {
        label: "Trade-offs",
        title: "What I chose, and what it cost",
        body: ["I wanted it to be free to run and to ask nothing of the learner."],
        bullets: [
          "Browser storage over accounts: there's nothing personal to protect, but progress doesn't move between devices.",
          "AI translation over a fixed dictionary: it can try any short phrase, but it can be wrong.",
          "Pronunciation by rule over recordings: every new translation gets a guide right away, but it doesn't mark pitch, which Igbo uses to tell words apart.",
        ],
      },
      {
        label: "Next",
        title: "What to know before relying on it",
        body: ["AI translation can be wrong, and more so for a language with less text online than English. Treat a translation as a starting point and check anything important with a fluent speaker."],
      },
    ],
  },
  {
    slug: "vns-caregivers-website",
    title: "A home care website that also runs the office",
    eyebrow: "Family business · 2026",
    lede:
      "My family's home care agency had 30 separate web pages and its staff paperwork scattered across them. The new site gives families clear answers, and gives the office one place to hire, onboard and get help.",
    role: "Design, requirements and delivery, built with Claude",
    period: "November 2026 – present",
    published: "2026-12-31",
    stack: ["HTML/CSS", "JavaScript", "Cloudflare Workers", "D1 (SQLite)", "R2", "Cloudflare Access", "GitHub Actions", "Playwright", "Claude"],
    facts: [
      { value: "30 → 6", label: "Old pages, now six main ones" },
      { value: "47", label: "Old page and file links that still work" },
      { value: "12 days", label: "From first design to live" },
      { value: "90%+", label: "Of the server code must be tested before a change can publish" },
    ],
    tldr: {
      problem: "Families had to click through page after page for basic answers, job seekers had to download a paper packet, and the office had nowhere to track any of it.",
      did: "Rebuilt the site around large type and a phone number on every screen, then added online applications, a staff area and an office portal.",
      result: "Live on vnscaregivers.com since November 27, 2026. There are no traffic or call numbers to share yet.",
    },
    flow: [
      { label: "Visitor", detail: "Family or job seeker" },
      { label: "Website", detail: "Clear pages, short forms", mine: true },
      { label: "Saved first", detail: "Database", mine: true },
      { label: "Then emailed", detail: "To the office", mine: true },
      { label: "Office portal", detail: "Hiring, forms, help", mine: true },
    ],
    flowNote: "A message is saved before it's emailed, so an email problem can't lose it.",
    links: [
      { label: "Visit vnscaregivers.com", url: "https://vnscaregivers.com" },
      { label: "How the site works, on GitHub", url: `${PROJECT_DOCS}/vns-caregivers-website.md` },
    ],
    codeNote: "The code belongs to the business and stays private, because the same project holds its staff documents.",
    sections: [
      {
        label: "The problem",
        title: "Basic answers were hard to find",
        body: [
          "The old Weebly site gave every topic its own page: each service, the office hours, the directions, the towns served. Families had to piece the answers together.",
          "Payroll schedules, timesheets and training files sat in public as loose downloads. Applying for a job meant downloading a packet.",
        ],
      },
      {
        label: "Design system",
        title: "Built for readers over 60",
        body: [
          "Many of the people choosing home care are older adults or their children, often in a stressful week. So the design puts clarity first and keeps the company's own colors, logo and photos.",
        ],
        bullets: [
          "Large type and strong contrast.",
          "The phone number is always in reach. On a phone, a call button stays on screen.",
          "The job application has three short sections and never asks for a Social Security number or bank details.",
        ],
      },
      {
        label: "Architecture",
        title: "One small program behind the pages",
        body: [
          "The public pages are plain HTML, put together by a small build script. One Cloudflare Worker sits in front of them. It forwards old links, protects the staff area, receives forms and runs the office portal. Records live in D1, a SQL database.",
        ],
      },
      {
        label: "What shipped",
        title: "An office portal, not just a website",
        body: ["The office asked for more than pages, so the site now covers daily work too."],
        bullets: [
          "A hiring pipeline and a checklist for each new hire.",
          "Electronic signatures through a private link that expires. The record keeps a fingerprint of exactly what was signed.",
          "Payroll dates, and help tickets that email the person when something changes.",
          "Permissions for each person and each area, checked on the server for every request, not just hidden on the page.",
        ],
      },
      {
        label: "Reliability",
        title: "Built so I don't have to watch it",
        body: ["A family business can't have someone on call for its website, so the site checks itself."],
        bullets: [
          "Every change gets its own preview and has to pass the automatic tests, including each page on a computer and a phone.",
          "After a release, the live site is checked. If it doesn't answer, the previous version goes back up.",
          "The database is backed up every night. Each backup is loaded into a practice database to prove it can be restored.",
          "Spam is kept but not emailed, so a real message caught by mistake can still be found.",
        ],
      },
      {
        label: "Trade-offs",
        title: "What I chose, and what it cost",
        body: ["The site has to run for years with little attention, so I leaned toward fewer moving parts."],
        bullets: [
          "Plain HTML over a framework: pages are fast and there's little to maintain, but shared parts need a build script.",
          "One program for the site and the portal: there's one thing to deploy and test. If the portal grew a lot, I'd split it out.",
          "Saving suspected spam over deleting it: a real message can always be found, but someone has to look.",
          "Paper for some forms: documents with their own signing rules, such as the I-9, aren't signed on screen. It's slower, but it avoids guessing at those rules.",
        ],
      },
      {
        label: "Outcome",
        title: "Where it stands",
        body: [
          "The site is live and the office uses it. Its first help ticket came in on December 11, 2026, and the fix was live the same day.",
          "I don't have results in calls or visitors yet. Google started collecting search data on November 28, so that's the next thing to measure.",
        ],
      },
    ],
  },
  {
    slug: "metro-testing-website",
    title: "Calming test-day nerves with a better website",
    eyebrow: "Family business · 2026",
    lede:
      "Metro Testing Service is an exam center my family runs. People visit its website the week of a big test, wanting to know where to go and what to bring. The redesign answers that first.",
    role: "Design, requirements and delivery, built with Claude",
    period: "November 2026 – present",
    published: "2026-12-31",
    stack: ["HTML/CSS", "JavaScript", "Cloudflare Workers", "Design system", "GitHub Actions", "Playwright", "Claude"],
    facts: [
      { value: "20", label: "Common questions answered before anyone has to call" },
      { value: "1", label: "Set of office hours. The old site listed two" },
      { value: "0", label: "Test-taker details collected by the calendar tool" },
      { value: "Soon", label: "Launch on metrotestingct.com" },
    ],
    tldr: {
      problem: "The old site showed a stock photo of a sofa, listed two different sets of hours, and scrolled sideways on a phone.",
      did: "Redesigned it with real photos, one set of facts, a test-day guide and a button that puts the exam on your calendar.",
      result: "The new site is built and tested. It hasn't replaced the old one yet, so there are no results to report.",
    },
    flow: [
      { label: "Exam booked", detail: "With the exam's sponsor" },
      { label: "Test-day guide", detail: "Parking to check-out", mine: true },
      { label: "Calendar reminder", detail: "Made in the browser", mine: true },
      { label: "Exam day", detail: "Arrive knowing the rules" },
    ],
    flowNote: "The highlighted parts are new in this redesign.",
    links: [
      { label: "See the before and after", url: "https://juasoh.com/web-design#metro" },
      { label: "How the site works, on GitHub", url: `${PROJECT_DOCS}/metro-testing-website.md` },
    ],
    codeNote: "The code belongs to the business, so its repository is private.",
    sections: [
      {
        label: "The problem",
        title: "A nervous visitor and no clear answers",
        body: [
          "Nobody visits a test center's website for fun. They have an exam coming and want three things: when it's open, where it is, and what to bring.",
          "The old home page had none of that. Two other pages disagreed about the hours, and the page about planning your test was one sentence and a form.",
        ],
      },
      {
        label: "Approach",
        title: "Answer the question before the phone rings",
        body: ["The hours, address and phone number are at the top of every page. After that, the site walks through the day."],
        bullets: [
          "A step-by-step guide with photos of the real building, from parking to check-out.",
          "A page of 20 common questions, also marked up so search engines can read the answers.",
          "Separate sections for test takers and for the schools and companies that send them.",
        ],
      },
      {
        label: "What shipped",
        title: "A reminder that collects nothing",
        body: [
          "Type in your exam date and the page makes a calendar file with the address, what to bring, and reminders the night before and 90 minutes ahead.",
          "The file is made inside the browser. No date or name is sent anywhere, so there's nothing to store or leak.",
        ],
      },
      {
        label: "Design system",
        title: "Two businesses, one set of parts",
        body: [
          "Metro shares its layout, fonts and page parts with my family's home care site. Only the colors, logo and a few special parts differ. The second site took less work because the first one had already solved the menus, the buttons and the phone layout.",
        ],
      },
      {
        label: "Reliability",
        title: "Moving without breaking links",
        body: ["The old site's page addresses are in bookmarks and Google results, so each one forwards to its new home."],
        bullets: [
          "A test checks that every old address lands on a page that exists.",
          "Every page is opened in a real browser on each change, at computer and phone sizes, in light and dark mode.",
          "Until launch, the new site asks search engines not to list it, so it can't compete with the old one.",
        ],
      },
      {
        label: "Trade-offs",
        title: "What I chose, and what it cost",
        body: ["The simplest version that answers a nervous visitor's questions won most of these."],
        bullets: [
          "No booking or forms: people book with their exam's sponsor, so the site stores nothing personal. It also means nobody can book here.",
          "A calendar file over email or text reminders: it's made in the visitor's browser and nothing is collected, but the center can't update a reminder once it's saved.",
          "A shared design over a custom one: the second site took less work, but the two family businesses look related.",
        ],
      },
      {
        label: "Next",
        title: "What's left",
        body: ["Moving the real address over. Then I can measure what matters: calls from the site, search clicks, and fewer repeat questions about hours, ID and parking."],
      },
    ],
  },
  {
    slug: "documentation-chatbot",
    title: "A GenAI chatbot for internal documentation",
    eyebrow: "The Hartford · 2025 internship",
    lede:
      "A retrieval-augmented chatbot on Claude 3.5 Sonnet and AWS Bedrock that answers engineers' questions from internal documentation.",
    role: "Tech & Ops LDP Intern, Cloud and Reliability Engineer",
    period: "May – August 2025",
    published: "2026-11-12",
    stack: ["AWS Bedrock", "Claude 3.5 Sonnet", "RAG", "ECS", "Lambda", "S3", "Terraform", "Angular"],
    facts: [
      { value: "1–2 hrs", label: "Saved per documentation lookup" },
      { value: "800+", label: "Engineers supported" },
      { value: "80%", label: "Fewer documentation queries" },
    ],
    tldr: {
      problem: "Engineers spent one to two hours per question digging through unstructured internal documentation.",
      did: "Led prompt engineering and designed a modular RAG pipeline on AWS Bedrock with Claude 3.5 Sonnet, plus an Angular chat UI.",
      result: "Lookups got one to two hours faster per query, documentation queries dropped by 80%, and the chatbot scaled to 800+ engineers.",
    },
    flow: [
      { label: "Unstructured docs", detail: "Internal documentation" },
      { label: "Processing pipeline", detail: "Modular ingestion", mine: true },
      { label: "Retrieval", detail: "RAG workflow", mine: true },
      { label: "Claude 3.5 Sonnet", detail: "On AWS Bedrock", mine: true },
      { label: "Chat UI", detail: "Responsive Angular app", mine: true },
    ],
    flowNote: "Runs across AWS ECS, Lambda, and S3, provisioned with Terraform within IAM and security policy.",
    codeNote: "The code and internal documentation belong to The Hartford, so I can't link to them.",
    sections: [
      {
        label: "The problem",
        title: "Answers buried in unstructured docs",
        body: [
          "Engineers were spending one to two hours tracking down answers spread across unstructured internal documentation.",
        ],
      },
      {
        label: "Approach",
        title: "Retrieval first, then generation",
        body: [
          "I led the prompt engineering and designed a modular pipeline that processes the unstructured documentation, retrieves the relevant passages, and has Claude 3.5 Sonnet on Bedrock answer from them.",
        ],
        bullets: [
          "Infrastructure provisioned with Terraform, compliant with AWS IAM and security protocols.",
          "RAG workflow running across AWS ECS, Lambda, and S3.",
          "A responsive Angular UI for real-time chat.",
        ],
      },
      {
        label: "Outcome",
        title: "Faster answers, at scale",
        body: [
          "The chatbot cut documentation lookup time by one to two hours per query and scaled to support more than 800 engineers. Agentic workflows for autonomous information retrieval reduced documentation queries by 80% across them.",
        ],
      },
    ],
  },
  {
    slug: "lab-inventory-system",
    title: "Real-time inventory for a research lab",
    eyebrow: "Alexion-AstraZeneca · 2023",
    lede:
      "A barcode-driven inventory system for biological samples and a BSL2 chemical inventory, built during a lab software internship.",
    role: "Lab Software Developer Intern",
    period: "October – December 2023",
    published: "2026-11-12",
    stack: ["Python", "Neptyne", "Barcodes"],
    facts: [
      { value: "1,600+", label: "Biological samples tracked" },
      { value: "20,000+", label: "BSL2 chemical inventory items" },
    ],
    tldr: {
      problem: "A research unit needed a live view of a large sample and chemical inventory without reconciling spreadsheets by hand.",
      did: "Led development of a barcode-driven, real-time inventory system in Python and Neptyne.",
      result: "One source of truth for 1,600+ biological samples and a 20,000+ item BSL2 chemical inventory.",
    },
    flow: [
      { label: "Barcode scan", detail: "Sample or compound" },
      { label: "Real-time database", detail: "Python + Neptyne", mine: true },
      { label: "Live inventory view", detail: "Quantities and unique IDs", mine: true },
    ],
    codeNote: "The code belongs to the company I interned for, so I can't link to it.",
    sections: [
      {
        label: "The problem",
        title: "A large inventory without a live view",
        body: [
          "The Rare Disease Unit needed one place to see what samples and compounds it had, how much, and where, without reconciling spreadsheets by hand.",
        ],
      },
      {
        label: "My contribution",
        title: "Designing the system",
        body: [
          "I led development of the inventory system in Python and Neptyne, with a real-time database keyed by barcode, quantity, and unique ID.",
        ],
      },
      {
        label: "Outcome",
        title: "One source of truth",
        body: [
          "The system handled more than 1,600 biological samples and a BSL2 chemical inventory of more than 20,000 items.",
        ],
      },
    ],
  },
];

/** Minutes to read the whole case study, at ~220 words a minute. */
export const readingMinutes = (study: CaseStudy) => {
  const text = [
    study.lede,
    ...study.sections.flatMap((section) => [section.title, ...section.body, ...(section.bullets ?? [])]),
  ].join(" ");
  return Math.max(1, Math.round(text.split(/\s+/).length / 220));
};

export const getCaseStudy = (slug: string | undefined) =>
  caseStudies.find((study) => study.slug === slug);
