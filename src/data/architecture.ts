/**
 * Architecture diagrams, by case study slug. A case study with an entry here
 * gets an "Architecture" section with the interactive diagram.
 *
 * Every part has two names: `plain` for anyone, `technical` for engineers. The
 * boxes and arrows are the same in both, so switching only relabels the map.
 * Keep this in step with docs/ARCHITECTURE.md.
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
      { id: "actions", at: { wide: [12, 154], narrow: [196, 14] }, plain: { label: "Automatic checks", detail: "Test every change" }, technical: { label: "GitHub Actions", detail: "Playwright, Checkov" } },
      { id: "terraform", at: { wide: [210, 154], narrow: [196, 132] }, plain: { label: "The blueprint", detail: "Sets up Amazon's side" }, technical: { label: "Terraform", detail: "OIDC, manual approval" } },
      { id: "analytics", at: { wide: [398, 154], narrow: [196, 330] }, plain: { label: "Visit counter", detail: "Google Analytics" }, technical: { label: "Analytics 4", detail: "Page views, events" } },
      { id: "api", at: { wide: [596, 286], narrow: [22, 448] }, plain: { label: "Front door", detail: "Limits who gets in" }, technical: { label: "API Gateway", detail: "CORS, throttling, JWT" } },
      { id: "contact", at: { wide: [398, 286], narrow: [196, 448] }, plain: { label: "Message helper", detail: "Checks for spam" }, technical: { label: "Contact Lambda", detail: "Python, write-only" } },
      { id: "admin", at: { wide: [398, 386], narrow: [22, 544] }, plain: { label: "My private inbox", detail: "Only I can sign in" }, technical: { label: "Admin Lambda", detail: "Behind Cognito + MFA" } },
      { id: "status", at: { wide: [398, 486], narrow: [22, 726] }, plain: { label: "Status reporter", detail: "Answers “is it up?”" }, technical: { label: "Status Lambda", detail: "Cached for 60 s" } },
      { id: "email", at: { wide: [210, 286], narrow: [196, 544] }, plain: { label: "Email to me", detail: "So I can reply" }, technical: { label: "SES", detail: "Reply-To the visitor" } },
      { id: "db", at: { wide: [210, 386], narrow: [22, 636] }, plain: { label: "Message storage", detail: "Locked and backed up" }, technical: { label: "DynamoDB", detail: "On-demand, encrypted" } },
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
    links: [
      { label: "Read the full technical write-up on GitHub", url: "https://github.com/ctmadejosh/joshua-asoh-portfolio-website/blob/main/docs/ARCHITECTURE.md" },
    ],
  },
};

export const getArchitecture = (slug: string | undefined): Architecture | undefined =>
  slug ? architectures[slug] : undefined;
