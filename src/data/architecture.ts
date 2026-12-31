/**
 * Architecture diagrams, by case study slug. A case study with an entry here
 * gets an "Architecture" section with the interactive diagram.
 *
 * Every part has two names: `plain` for anyone, `technical` for engineers. The
 * boxes and arrows are the same in both, so switching only relabels the map.
 * Keep this in step with docs/ARCHITECTURE.md, docs/projects/ and the Driftwood
 * model of the same system in architecture/<slug>.yaml.
 *
 * Coordinates are SVG units, for a wide and a phone-sized drawing. Labels don't
 * wrap: keep them to about 18 characters, and detail lines to about 22.
 */
import type { Cut } from "./explainers";

export type Layout = "wide" | "narrow";
type Words = { label: string; detail: string };
type Point = [x: number, y: number];

export type ArchNode = { id: string; at: Record<Layout, Point> } & Record<Cut, Words>;
/** `path` is an SVG path; its last point gets the arrowhead. */
export type ArchEdge = { id: string; path: Record<Layout, string> };
export type ArchZone = {
  id: string;
  /** x, y, width, height */
  box: Record<Layout, [number, number, number, number]>;
  /** Where the label starts, clear of any arrow entering from above. */
  labelX: Record<Layout, number>;
} & Record<Cut, string>;
/** One thing that happens in the system: the parts it touches, in order. */
export type Journey = { id: string; nodes: string[]; edges: string[] } & Record<Cut, { title: string; text: string }>;

export type Architecture = {
  title: string;
  intro: Record<Cut, string>;
  /** For screen readers, in place of the drawing. */
  alt: string;
  size: Record<Layout, { width: number; height: number; nodeWidth: number; nodeHeight: number }>;
  zones: ArchZone[];
  nodes: ArchNode[];
  edges: ArchEdge[];
  journeys: Journey[];
  /** For screen readers: what the Driftwood picture shows. Needs architecture/<slug>.yaml, see docs/driftwood.md. */
  driftwoodAlt?: string;
  links?: { label: string; url: string }[];
};

const architectures: Record<string, Architecture> = {
  "this-website": {
    title: "How the whole site fits together",
    intro: {
      plain: "Every box is one part of this website, and the arrows show what talks to what. Pick something that happens to see which parts it uses.",
      technical: "Static pages on Cloudflare, a serverless API on AWS, and separate deploy paths for each. Pick a flow to trace it.",
    },
    alt: "Architecture diagram. Code on GitHub goes to a Cloudflare build, which publishes the site that visitors' browsers load. GitHub Actions tests changes and uses Terraform to set up AWS. The browser calls API Gateway on AWS, which runs separate functions for the contact form, the private inbox and the status page. Messages are kept in DynamoDB and emailed with SES; health checks are kept in CloudWatch. Each path is described as text after the drawing.",
    size: {
      wide: { width: 760, height: 580, nodeWidth: 152, nodeHeight: 62 },
      narrow: { width: 360, height: 806, nodeWidth: 142, nodeHeight: 62 },
    },
    zones: [
      { id: "cloudflare", plain: "Cloudflare · the pages", technical: "Cloudflare", box: { wide: [198, 6, 364, 112], narrow: [6, 100, 170, 206] }, labelX: { wide: 212, narrow: 44 } },
      { id: "aws", plain: "Amazon's cloud · does the live work", technical: "AWS · us-east-1", box: { wide: [4, 250, 752, 326], narrow: [4, 416, 352, 386] }, labelX: { wide: 18, narrow: 44 } },
    ],
    nodes: [
      { id: "github", at: { wide: [12, 40], narrow: [22, 14] }, plain: { label: "My code", detail: "Every change is saved" }, technical: { label: "GitHub", detail: "Pull request, then main" } },
      { id: "build", at: { wide: [210, 40], narrow: [22, 132] }, plain: { label: "Page builder", detail: "Finishes every page" }, technical: { label: "Site build", detail: "Vite + pre-rendering" } },
      { id: "site", at: { wide: [398, 40], narrow: [22, 228] }, plain: { label: "The website", detail: "Finished pages, ready" }, technical: { label: "Workers", detail: "Static assets, no server" } },
      { id: "browser", at: { wide: [596, 40], narrow: [22, 330] }, plain: { label: "You", detail: "Your phone or laptop" }, technical: { label: "Browser", detail: "HTML, then hydration" } },
      { id: "actions", at: { wide: [12, 154], narrow: [196, 14] }, plain: { label: "Safety checks", detail: "Test every change" }, technical: { label: "GitHub Actions", detail: "Playwright, Checkov" } },
      { id: "terraform", at: { wide: [210, 154], narrow: [196, 132] }, plain: { label: "The blueprint", detail: "Sets up Amazon's side" }, technical: { label: "Terraform", detail: "OIDC, manual approval" } },
      { id: "analytics", at: { wide: [398, 154], narrow: [196, 330] }, plain: { label: "Visit counter", detail: "Google Analytics" }, technical: { label: "Analytics 4", detail: "Page views, events" } },
      { id: "api", at: { wide: [596, 286], narrow: [22, 448] }, plain: { label: "Front door", detail: "Limits who gets in" }, technical: { label: "API Gateway", detail: "CORS, throttling, JWT" } },
      { id: "contact", at: { wide: [398, 286], narrow: [196, 448] }, plain: { label: "Message helper", detail: "Checks for spam" }, technical: { label: "Contact Lambda", detail: "Python, write-only" } },
      { id: "admin", at: { wide: [398, 386], narrow: [22, 544] }, plain: { label: "My private inbox", detail: "Only I can sign in" }, technical: { label: "Admin Lambda", detail: "Behind Cognito + MFA" } },
      { id: "status", at: { wide: [398, 486], narrow: [22, 726] }, plain: { label: "Status reporter", detail: "Answers “is it up?”" }, technical: { label: "Status Lambda", detail: "Cached for 60 s" } },
      { id: "email", at: { wide: [210, 286], narrow: [196, 544] }, plain: { label: "Email to me", detail: "So I can reply" }, technical: { label: "SES", detail: "Reply-To the visitor" } },
      { id: "db", at: { wide: [210, 386], narrow: [22, 636] }, plain: { label: "Message storage", detail: "Locked and backed up" }, technical: { label: "DynamoDB", detail: "Encrypted at rest" } },
      { id: "metrics", at: { wide: [210, 486], narrow: [196, 726] }, plain: { label: "Health records", detail: "Warns me of trouble" }, technical: { label: "CloudWatch", detail: "Metrics, alarms → SNS" } },
      { id: "checker", at: { wide: [12, 486], narrow: [196, 636] }, plain: { label: "Health check", detail: "Runs every 5 minutes" }, technical: { label: "Uptime Lambda", detail: "EventBridge, 5 min" } },
    ],
    edges: [
      { id: "github-build", path: { wide: "M164 71H208", narrow: "M34 76V130" } },
      { id: "build-site", path: { wide: "M362 71H396", narrow: "M93 194V226" } },
      { id: "site-browser", path: { wide: "M550 71H594", narrow: "M93 290V328" } },
      { id: "github-actions", path: { wide: "M88 102V152", narrow: "M164 45H194" } },
      { id: "actions-terraform", path: { wide: "M164 185H208", narrow: "M267 76V130" } },
      { id: "terraform-aws", path: { wide: "M286 216V248", narrow: "M338 163H348V414" } },
      { id: "browser-analytics", path: { wide: "M640 102V185H552", narrow: "M164 361H194" } },
      { id: "browser-api", path: { wide: "M690 102V284", narrow: "M34 392V446" } },
      { id: "api-contact", path: { wide: "M596 317H552", narrow: "M164 479H194" } },
      { id: "api-admin", path: { wide: "M596 317H574V417H552", narrow: "M93 510V542" } },
      { id: "api-status", path: { wide: "M596 317H574V517H552", narrow: "M22 479H12V757H20" } },
      { id: "contact-db", path: { wide: "M398 317H380V417H364", narrow: "M267 510V527H180V667H166" } },
      { id: "contact-email", path: { wide: "M398 317H364", narrow: "M267 510V542" } },
      { id: "admin-db", path: { wide: "M398 417H364", narrow: "M93 606V634" } },
      { id: "status-metrics", path: { wide: "M398 517H364", narrow: "M164 757H194" } },
      { id: "checker-metrics", path: { wide: "M164 517H208", narrow: "M267 698V724" } },
    ],
    journeys: [
      {
        id: "visit",
        nodes: ["site", "browser", "analytics"],
        edges: ["site-browser", "browser-analytics"],
        plain: { title: "You open a page", text: "The page is already finished and waiting, so it shows up fast. A counter tells me which pages people visit." },
        technical: { title: "Page load", text: "Workers serves pre-rendered HTML with no origin server, React hydrates it, and page views go to Google Analytics 4." },
      },
      {
        id: "message",
        nodes: ["browser", "api", "contact", "db", "email"],
        edges: ["browser-api", "api-contact", "contact-db", "contact-email"],
        plain: { title: "You send me a message", text: "It's checked for spam, saved, and then emailed to me. Saving comes first, so an email problem can't lose it." },
        technical: { title: "POST /contact", text: "API Gateway throttles, Lambda validates and scores for spam, then PutItem before SendEmail. An SES failure raises an alarm, and the message is already stored." },
      },
      {
        id: "inbox",
        nodes: ["browser", "api", "admin", "db"],
        edges: ["browser-api", "api-admin", "admin-db"],
        plain: { title: "I read my messages", text: "I sign in with a password and a code from my phone. Nobody else can open the inbox." },
        technical: { title: "GET /messages", text: "Cognito issues a token (PKCE and TOTP), API Gateway's JWT authorizer checks it, and the Lambda checks the owner before a Scan." },
      },
      {
        id: "change",
        nodes: ["github", "actions", "build", "site", "terraform"],
        edges: ["github-actions", "github-build", "build-site", "actions-terraform", "terraform-aws"],
        plain: { title: "I change something", text: "Tests run on the change first. Once I accept it, the pages update by themselves. Changes to Amazon's side wait for my approval." },
        technical: { title: "Pull request to production", text: "Actions tests the pull request. Merging to main triggers the Cloudflare build; AWS changes go through Terraform with OIDC credentials after a manual approval." },
      },
      {
        id: "check",
        nodes: ["checker", "metrics"],
        edges: ["checker-metrics"],
        plain: { title: "The site checks itself", text: "Every five minutes, a small program makes sure everything is working. If two checks in a row fail, I get an email." },
        technical: { title: "Uptime monitoring", text: "EventBridge runs a Lambda every 5 minutes that requests the site and the API and records Up and LatencyMs. Two failures in a row alert me through SNS." },
      },
      {
        id: "status",
        nodes: ["browser", "api", "status", "metrics"],
        edges: ["browser-api", "api-status", "status-metrics"],
        plain: { title: "You check if it's working", text: "The Status page looks up those health records and shows how often the site has been up." },
        technical: { title: "GET /status", text: "A read-only Lambda queries CloudWatch for uptime and latency, and caches the answer in memory for 60 seconds." },
      },
    ],
    driftwoodAlt: "Request flow drawn by Driftwood. From the internet, juasoh.com serves the finished pages, and the API at aws.juasoh.com passes requests to the contact form, the private inbox, and the status and visitor totals. Those use the message storage, my list of sites, the public visitor totals, email and the health records. Separately, one timer starts the uptime check every five minutes and another refreshes the visitor totals every hour.",
    links: [
      { label: "Read the full technical write-up on GitHub", url: "https://github.com/ctmadejosh/joshua-asoh-portfolio-website/blob/main/docs/ARCHITECTURE.md" },
    ],
  },
  "social-planner": {
    title: "How the planner fits together",
    intro: {
      plain: "Every box is one part of the planner. Pick something that happens to see which parts it uses, starting with how my accounts get connected.",
      technical: "One Worker with two entry points, web requests and a one-minute cron, over D1 and R2. Pick a flow to trace it.",
    },
    alt: "Architecture diagram. The planner page calls a Cloudflare Worker, which a timer also wakes every minute. To connect an account, the Worker sends the browser to the network's own sign-in page, which sends back a one-time code. The Worker trades the code for an access token by calling the network, encrypts it with a key held as a Cloudflare secret, and saves it in the D1 database. Photos and videos are in R2 storage. Reminders and warnings go to a phone. Each path is described as text after the drawing.",
    size: {
      wide: { width: 760, height: 348, nodeWidth: 152, nodeHeight: 62 },
      narrow: { width: 360, height: 524, nodeWidth: 142, nodeHeight: 62 },
    },
    zones: [
      { id: "cloudflare", plain: "On Cloudflare", technical: "Cloudflare", box: { wide: [198, 6, 364, 336], narrow: [4, 104, 352, 308] }, labelX: { wide: 212, narrow: 16 } },
    ],
    nodes: [
      { id: "page", at: { wide: [12, 40], narrow: [22, 14] }, plain: { label: "My planner", detail: "Where I write posts" }, technical: { label: "Planner page", detail: "Calls a JSON API" } },
      { id: "signin", at: { wide: [12, 154], narrow: [196, 14] }, plain: { label: "Network's sign-in", detail: "I say yes there" }, technical: { label: "OAuth consent", detail: "One app per network" } },
      { id: "phone", at: { wide: [12, 268], narrow: [22, 454] }, plain: { label: "My phone", detail: "Reminders, warnings" }, technical: { label: "Web Push", detail: "Reminders and alerts" } },
      { id: "timer", at: { wide: [210, 40], narrow: [196, 246] }, plain: { label: "A timer", detail: "Rings every minute" }, technical: { label: "Cron trigger", detail: "Every minute" } },
      { id: "worker", at: { wide: [210, 154], narrow: [109, 148] }, plain: { label: "The engine", detail: "Does all the work" }, technical: { label: "Worker", detail: "API and scheduler" } },
      { id: "key", at: { wide: [398, 40], narrow: [22, 246] }, plain: { label: "The key", detail: "Kept apart from data" }, technical: { label: "Worker secret", detail: "AES-256-GCM key" } },
      { id: "db", at: { wide: [210, 268], narrow: [22, 338] }, plain: { label: "The records", detail: "Posts, locked passes" }, technical: { label: "D1 (SQLite)", detail: "Posts, sealed tokens" } },
      { id: "media", at: { wide: [398, 268], narrow: [196, 338] }, plain: { label: "Media storage", detail: "Photos and videos" }, technical: { label: "R2", detail: "Uploaded in parts" } },
      { id: "networks", at: { wide: [596, 154], narrow: [196, 454] }, plain: { label: "The networks", detail: "Where posts go live" }, technical: { label: "Network APIs", detail: "Called by the Worker" } },
    ],
    edges: [
      { id: "page-worker", path: { wide: "M164 71H181V166H208", narrow: "M130 76V146" } },
      { id: "signin-worker", path: { wide: "M164 185H208", narrow: "M212 76V146" } },
      { id: "worker-signin", path: { wide: "M210 204H166", narrow: "M236 148V78" } },
      { id: "worker-phone", path: { wide: "M230 216V242H181V299H166", narrow: "M180 210V485H166" } },
      { id: "timer-worker", path: { wide: "M286 102V152", narrow: "M296 246V179H253" } },
      { id: "key-worker", path: { wide: "M398 71H380V170H364", narrow: "M64 246V179H107" } },
      { id: "worker-db", path: { wide: "M286 216V266", narrow: "M172 210V369H166" } },
      { id: "worker-media", path: { wide: "M330 216V242H474V266", narrow: "M188 210V369H194" } },
      { id: "worker-networks", path: { wide: "M362 190H594", narrow: "M180 210V485H194" } },
    ],
    journeys: [
      {
        id: "connect",
        nodes: ["page", "worker", "signin", "networks", "key", "db"],
        edges: ["page-worker", "worker-signin", "signin-worker", "worker-networks", "key-worker", "worker-db"],
        plain: { title: "I connect an account", text: "The planner sends me to the network's own sign-in page, so it never sees that password. I say yes, the network gives the planner a pass, and the pass is locked before it's saved." },
        technical: { title: "OAuth connect", text: "Redirect with a random state, check it on return, exchange the one-time code for a token on the server, then encrypt with AES-256-GCM before the UPDATE. The browser never receives the token." },
      },
      {
        id: "renew",
        nodes: ["timer", "worker", "db", "key", "networks", "phone"],
        edges: ["timer-worker", "worker-db", "key-worker", "worker-networks", "worker-phone"],
        plain: { title: "A pass is running out", text: "Instagram and Threads passes are swapped for new ones up to ten days early, and TikTok's when it's needed. LinkedIn's can't be swapped, so my phone tells me to sign in again." },
        technical: { title: "Token renewal", text: "Cron renews Instagram and Threads tokens within 10 days of expiry. TikTok uses its refresh token when under an hour is left. LinkedIn has no refresh here, so a push asks me to reconnect 5 days before." },
      },
      {
        id: "schedule",
        nodes: ["page", "worker", "media", "db"],
        edges: ["page-worker", "worker-media", "worker-db"],
        plain: { title: "I schedule a post", text: "The video is stored first, in pieces, so a bad connection only repeats one piece. Then the post is saved with one line for each network." },
        technical: { title: "Schedule", text: "The file streams to R2 in 10 MB parts with retries. The post and one target row per network are written in one transaction." },
      },
      {
        id: "publish",
        nodes: ["timer", "worker", "db", "key", "media", "networks"],
        edges: ["timer-worker", "worker-db", "key-worker", "worker-media", "worker-networks"],
        plain: { title: "A post goes out", text: "Every minute the engine looks for posts that are due, unlocks the right pass, and sends the video. It works in small steps and remembers where it stopped." },
        technical: { title: "Publish", text: "Cron takes a lock on each due target, decrypts its token in memory and advances a state machine. A last claim comes right before the public request." },
      },
      {
        id: "unsure",
        nodes: ["worker", "networks", "db", "phone"],
        edges: ["worker-networks", "worker-db", "worker-phone"],
        plain: { title: "A network doesn't answer", text: "The post might be live or might not. The planner marks it \"unsure\", tells my phone, and never sends it again by itself." },
        technical: { title: "Ambiguous publish", text: "A timeout or 5xx after the claim marks the target unsure and sends a push. It's never retried automatically: at-most-once." },
      },
    ],
    driftwoodAlt: "Request flow drawn by Driftwood. The planner page and a timer both call the engine, which uses the records and the media storage, publishes to the social networks and sends reminders to my phone.",
    links: [
      { label: "Read how accounts connect, step by step, on GitHub", url: "https://github.com/ctmadejosh/joshua-asoh-portfolio-website/blob/main/docs/projects/social-planner.md#how-an-account-gets-connected" },
    ],
  },
  "muta-igbo": {
    title: "How the Igbo app fits together",
    intro: {
      plain: "Almost everything happens on your own device. Only the translator needs help from outside. Pick something that happens to see which parts it uses.",
      technical: "A static page with local state, plus one Worker route over Workers AI. Pick a flow to trace it.",
    },
    alt: "Architecture diagram. The app runs in the visitor's browser and keeps progress there. For translations it calls a translator on Cloudflare, which looks for a saved answer first, then asks one AI model, and a backup model if that fails. Good answers are saved for up to 30 days. Each path is described as text after the drawing.",
    size: {
      wide: { width: 760, height: 336, nodeWidth: 152, nodeHeight: 62 },
      narrow: { width: 360, height: 424, nodeWidth: 142, nodeHeight: 62 },
    },
    zones: [
      { id: "device", plain: "Your phone or laptop", technical: "Browser", box: { wide: [4, 6, 188, 324], narrow: [4, 4, 352, 108] }, labelX: { wide: 18, narrow: 16 } },
      { id: "cloudflare", plain: "On Cloudflare", technical: "Cloudflare", box: { wide: [274, 6, 482, 324], narrow: [4, 152, 352, 268] }, labelX: { wide: 288, narrow: 124 } },
    ],
    nodes: [
      { id: "app", at: { wide: [22, 137], narrow: [22, 38] }, plain: { label: "The app", detail: "Lessons, flashcards" }, technical: { label: "Static page", detail: "Lessons, SRS, phonics" } },
      { id: "progress", at: { wide: [22, 246], narrow: [196, 38] }, plain: { label: "Your progress", detail: "Never leaves here" }, technical: { label: "localStorage", detail: "Streak, cards, phrases" } },
      { id: "worker", at: { wide: [292, 137], narrow: [22, 192] }, plain: { label: "The translator", detail: "Checks every answer" }, technical: { label: "Worker", detail: "POST /api/translate" } },
      { id: "cache", at: { wide: [586, 40], narrow: [196, 192] }, plain: { label: "Saved answers", detail: "Kept up to 30 days" }, technical: { label: "Edge cache", detail: "Per location, 30 days" } },
      { id: "model1", at: { wide: [586, 137], narrow: [196, 270] }, plain: { label: "AI model", detail: "Writes the Igbo" }, technical: { label: "Workers AI", detail: "JSON, low temperature" } },
      { id: "model2", at: { wide: [586, 246], narrow: [196, 348] }, plain: { label: "Backup AI", detail: "If the first one fails" }, technical: { label: "Fallback model", detail: "On error or bad JSON" } },
    ],
    edges: [
      { id: "app-progress", path: { wide: "M98 199V244", narrow: "M164 69H194" } },
      { id: "app-worker", path: { wide: "M174 168H290", narrow: "M93 100V190" } },
      { id: "worker-cache", path: { wide: "M444 168H515V71H584", narrow: "M164 223H194" } },
      { id: "worker-model1", path: { wide: "M444 168H584", narrow: "M108 254V301H194" } },
      { id: "worker-model2", path: { wide: "M444 168H515V277H584", narrow: "M78 254V379H194" } },
    ],
    journeys: [
      {
        id: "practice",
        nodes: ["app", "progress"],
        edges: ["app-progress"],
        plain: { title: "You practice a phrase", text: "The lessons are inside the page. Your streak and flashcards are saved on your own device, with no account." },
        technical: { title: "Practice", text: "No network calls. Card levels wait 1, 3, 7, 16, then 35 days, and the state is written to localStorage." },
      },
      {
        id: "saved",
        nodes: ["app", "worker", "cache"],
        edges: ["app-worker", "worker-cache"],
        plain: { title: "Someone already asked", text: "If the same phrase was translated before, the saved answer usually comes straight back. It's faster and costs nothing." },
        technical: { title: "Cache hit", text: "The key is the text in lower case with extra spaces removed. The cache is per Cloudflare location, so a hit is likely but not guaranteed." },
      },
      {
        id: "translate",
        nodes: ["app", "worker", "model1", "cache"],
        edges: ["app-worker", "worker-model1", "worker-cache"],
        plain: { title: "You ask something new", text: "The translator asks an AI model for the Igbo, the meaning, a tip and a likely reply. It checks the answer, then saves it for next time." },
        technical: { title: "Cache miss", text: "The Worker asks for JSON in a fixed shape, checks every field, drops a half-finished reply, and caches the result for up to 30 days." },
      },
      {
        id: "backup",
        nodes: ["app", "worker", "model1", "model2", "cache"],
        edges: ["app-worker", "worker-model1", "worker-model2", "worker-cache"],
        plain: { title: "The first AI fails", text: "If the first model fails or answers in the wrong format, a second one tries. You just see the answer." },
        technical: { title: "Fallback", text: "An error or invalid JSON from the first model sends the same request to the second. Its answer goes through the same checks." },
      },
    ],
    driftwoodAlt: "Request flow drawn by Driftwood. The app saves progress on the visitor's device and sends translations to the translator, which uses the saved answers, the first AI model and a backup AI model.",
    links: [
      { label: "Read how the app works, on GitHub", url: "https://github.com/ctmadejosh/joshua-asoh-portfolio-website/blob/main/docs/projects/muta-igbo.md" },
    ],
  },
};

export const getArchitecture = (slug: string | undefined): Architecture | undefined =>
  slug ? architectures[slug] : undefined;
