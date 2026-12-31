# How juasoh.com works, end to end

This is the technical tour: what each part does, where data comes from, where it's stored, what's cached, and how to rebuild it. It's written to be explained out loud, so each section starts with the short answer.

There's an interactive version of the diagram, in plain English and technical wording, on [the case study](https://juasoh.com/work/this-website#architecture). It's drawn from `src/data/architecture.ts`, so update that file when the system changes. Next to it is [a map drawn by Driftwood](https://juasoh.com/architecture/this-website/) from `architecture/this-website.yaml` ([how that works](driftwood.md)).

Deeper guides: [the AWS backend](aws/contact-backend.md) · [explainer videos](explainer-videos.md) · [share links and attribution](share-links.md)

## The 60-second version

> juasoh.com is a **React and TypeScript** site. At build time every page is rendered to **static HTML**, and **Cloudflare Workers** serves those files, so there's no web server and no database behind the pages. Content lives in **typed data files** in the repo, not a CMS. The only things that need a server (the contact form, a private inbox, and a status page) call a small **serverless API on AWS**: API Gateway, Lambda in Python, DynamoDB, and SES, all defined in **Terraform**. **GitHub Actions** tests every change. Cloudflare deploys the site on merge, and the AWS side deploys after a manual approval, with no stored AWS keys.

```mermaid
flowchart TB
    subgraph Build["Build (on every push)"]
        D[src/data/*.ts<br/>content] --> V[Vite build]
        GHS[GitHub commit search] --> D
        V --> PR[prerender.mjs<br/>HTML per route, sitemap, RSS, CSP]
    end
    PR --> CF[Cloudflare Workers<br/>static assets]
    CF -- "HTML, then hydrate" --> B[Visitor's browser]
    B -- "POST /contact" --> AG[API Gateway<br/>aws.juasoh.com]
    B -- "GET /status" --> AG
    B -- "/inbox, with login token" --> AG
    AG --> L1[contact Lambda] --> DB[(DynamoDB)]
    L1 --> SES[SES email]
    AG --> L2[admin Lambda] --> DB
    AG --> L3[status Lambda] --> CW[(CloudWatch metrics)]
    EB[EventBridge<br/>every 5 min] --> L4[status-check Lambda] --> CW
    B -. page views .-> GA[Google Analytics 4]
```

## From concept to production

1. **Concept.** My first site was a single page whose contact form never sent anything. The goal for this one was to show how I build, not only describe it. The original plan is in [the redesign proposal](portfolio-redesign-proposal.md).
2. **Structure.** Separate pages for work, projects, and experience, so each case study has its own link and preview card.
3. **Design system.** Colours, type, and spacing are defined once as tokens in `src/index.css` and `tailwind.config.ts`, in light and dark. The pages, preview images, and videos use the same look.
4. **Front end first.** Static pages shipped before any backend. The form fell back to the visitor's email app until the API existed.
5. **Backend.** The AWS contact API, then the private inbox, then uptime monitoring, each added in Terraform through pull requests.
6. **Quality gates.** Browser tests, accessibility checks, and security scans run on every pull request, so later changes are cheap to make.

## The front end

**Short answer:** React for components, pre-rendering for speed and search, hydration for interactivity.

- **Entry points.** `src/main.tsx` runs in the browser. `src/entry-server.tsx` runs at build time and lists the routes.
- **Build.** `bun run build` does four things in order:
  1. `scripts/github-activity.mjs` refreshes the commit graph's data.
  2. `vite build` makes the browser bundle.
  3. `vite build --ssr` makes a version Node can run.
  4. `scripts/prerender.mjs` renders each route to its own HTML file with its own title, description, preview image, and structured data. It also writes the sitemap, the RSS feed, and the Content-Security-Policy hashes.
- **Hydration.** The browser shows finished HTML straight away, then React attaches to it. Later clicks change pages without a full reload. The first browser render must match the HTML exactly, so anything only the browser knows (theme, URL hash, screen size) is read after hydration.
- **Home screen.** `public/site.webmanifest` sets `"display": "standalone"`, so the site opens like an app, without the browser's address bar, when someone adds it to their phone's home screen. There's no service worker, so it still needs a connection, and a new deploy shows up the next time a page loads. Going back uses the phone's own back swipe or button.

**Why pre-render instead of server-side rendering?** The content only changes when I deploy, so rendering per visit would add cost and failure points for the same HTML. **Why not a plain single-page app?** Search engines and link previews would get an empty page.

The home page also changes with the season and counts down to New Year: see [seasons.md](seasons.md).

## Where content and data come from

**Short answer:** almost everything is in the repo. Three things come from outside.

| Data | Source | When it's read | If the source is down |
|---|---|---|---|
| Case studies, projects, experience, résumé page, posts | `src/data/*.ts` | Build time | Can't be: it's in the repo |
| Commit graph on `/coding` | GitHub's public commit search | Build time | The build uses the last committed copy, `github-activity.json` |
| Uptime, response times, month's cost on `/status` | CloudWatch, through `GET /status` | When the page opens | The page says status is unavailable |
| Recent deploys on `/status` | GitHub Actions API | When the page opens | That section links to GitHub instead |
| Explainer videos | `src/data/explainers.ts`, rendered to files | On my machine, then committed | Can't be: they're files |

TypeScript types act as the schema. For example, a case study must have a `slug`, `tldr`, `flow`, `facts`, and `sections`, or the type check fails. One entry in `work.ts` produces the page, its card, the sitemap entry, the RSS item, and the search data. Figures used on several pages are defined once in `src/data/site.ts`, so they can't disagree.

## What happens when someone sends a message

**Short answer:** validate, save, then email, in that order.

```mermaid
sequenceDiagram
    participant B as Browser
    participant G as API Gateway
    participant L as Lambda
    participant D as DynamoDB
    participant S as SES
    B->>G: POST /contact (JSON)
    G->>G: CORS and rate limit (2/s, burst 5)
    G->>L: invoke
    L->>L: size limit, honeypot, validation
    L->>D: count this sender (5 an hour, then 429)
    L->>L: spam score
    L->>D: PutItem
    alt looks like spam
        L-->>B: 200, saved but not emailed
    else normal message
        L->>S: SendEmail, Reply-To visitor
        L-->>B: 200, with the message id
    end
    Note over B: On a server error or a 10 s timeout, open the visitor's email app with the message filled in
```

If SES fails, the message is already saved, the visitor still sees success, and an alarm emails me.

## How data is stored

**Short answer:** four small DynamoDB tables (messages, message counts, my private list of sites, and public visitor totals), CloudWatch for metrics, and nothing else server-side.

**Messages** are in the table `juasoh-contact-messages`, one item per message:

| Field | Type | Notes |
|---|---|---|
| `id` | string, **partition key** | A random UUID. There's no sort key and no secondary index |
| `created_at` | string | ISO 8601, UTC |
| `user_name`, `user_email`, `subject`, `message` | string | Trimmed, with maximum lengths of 100, 254, 150, and 5,000 |
| `source` | string | Where the visit began, such as `linkedin` |
| `spam_reasons` | string | Comma-separated. Empty means a normal message |
| `expires_at` | number | A year after sending. DynamoDB deletes the item within a few days of it. Messages from before January 2027 have none and stay until I delete them |
| `source_ip`, `user_agent` | string | Kept for abuse investigations, never sent to the inbox page |

- **Protection:** encrypted at rest, restorable to any second in the last 35 days, and locked against accidental deletion.
- **Access pattern:** the inbox reads the whole table with a `Scan`, sorts by date in Python, and returns at most 1,000. For a personal contact form that's simpler and cheaper than an index. With many thousands of messages I'd add a secondary index on date and use `Query` with paging.

**Message counts** are in `juasoh-contact-limits`: how many messages one connection sent this hour, and how many were emailed today. The key is a one-way hash of the address and the hour, never the address itself, and rows expire on their own.

**My list of subdomains** is in `juasoh-contact-sites`, one item per site. It's kept out of this public repository on purpose. Visitor numbers come from Google Analytics when the admin page asks. See [the Sites tab](subdomain-analytics.md).

**Uptime history** is CloudWatch custom metrics: `Up` (1 or 0) and `LatencyMs`, per target. Uptime percentage is the sum of `Up` divided by the number of checks, so CloudWatch does the time-series storage and there's no second database.

**In the visitor's browser:** the theme choice (`localStorage`), the visit's traffic source, and, for me only, the inbox login token (both `sessionStorage`, gone when the tab closes).

## Caching

**Short answer:** the pages are files on Cloudflare's network, and the slower reads are cached in Lambda memory.

| What | Where | How long | Why |
|---|---|---|---|
| HTML, JS, CSS, images | Cloudflare's network, and the browser with an ETag check | The browser rechecks each time and gets a short "304 Not Modified" if nothing changed | A deploy shows up immediately |
| Explainer videos, posters, captions | Browser | 1 year | The URL carries a fingerprint that changes when the video does |
| `GET /status` | Lambda memory, plus `max-age=60` | 60 seconds | A busy page costs a few CloudWatch reads a minute at most |
| `GET /costs` | Lambda memory | 15 minutes | Billing figures change only a few times a day |
| `GET /traffic` | Lambda memory | 15 minutes | Google updates its reports every few hours |
| `GET /stats` | Lambda memory and the browser | 10 minutes | The totals are refreshed once an hour |
| `GET /messages`, `GET /sites` | Nowhere (`no-store`) | Never | Private data mustn't sit in a cache |
| CORS preflight | Browser | 1 hour | Saves a request before each form post |

Lambda memory belongs to one running copy of the function, so two copies can each hold their own version for up to a minute. That's fine for a status page. If it had to be exact, I'd use a shared cache such as ElastiCache, which would cost more than the rest of the site.

## Queues and background work

**Short answer:** there's no queue, on purpose. The one background job is a schedule.

- **Why no queue:** the form handles a few messages a month, and saving happens before emailing, so nothing is lost if email fails. **What I'd change at higher volume:** put SQS between the save and the email, with retries and a dead-letter queue, so a slow or failing SES never delays the visitor and failed emails retry themselves. Today a failed email raises an alarm and I read the message in the inbox.
- **The schedule:** EventBridge runs the uptime check every 5 minutes. Two failures in a row send an alert.

## Security

- **Browser:** a strict Content-Security-Policy with script hashes, HSTS, and no third-party scripts except analytics (`public/_headers`). Visitors can turn analytics cookies off from the first-visit notice or the privacy page (`src/lib/cookieChoice.ts`).
- **Form:** a limit per sender counted on the server, an overall rate limit, a honeypot, length limits, header-injection checks, and spam scoring.
- **Inbox:** Cognito login with an authenticator code, OAuth with PKCE, a token check at API Gateway, then an owner check in the Lambda.
- **Permissions:** one role per Lambda. The public one can add messages but can't read or delete them. A permissions boundary caps them all.
- **Deploys:** GitHub gets short-lived AWS credentials through OIDC, so there are no keys to leak. Only the `main` branch can get them; pull requests can't. See [the security model](aws/security-model.md).

## Tests and delivery

| Trigger | Runs | Then |
|---|---|---|
| Pull request touching the site | Lint, types, build, Playwright on desktop and phone, Lighthouse | Cloudflare posts a preview link |
| Pull request touching AWS | Python unit tests, Terraform checks, access-rule tests, Checkov | No AWS access |
| Merge to `main` | The same checks, alongside the deploy | Cloudflare deploys the site straight away; AWS changes get a read-only plan, then wait for my approval |

The pull request is where problems get caught: Cloudflare's deploy doesn't wait for the checks on `main`. CodeQL and dependency review also run on pull requests.

## Scripts

| Command | What it does | Reads | Writes |
|---|---|---|---|
| `bun run build` | Full production build | `src/`, GitHub's API | `dist/` |
| `bun run test:e2e` | Browser tests against the build | `dist/` | A report |
| `npm run driftwood` | Interactive architecture maps (also part of the build) | `architecture/*.yaml`, `wrangler.jsonc` | `public/architecture/`, not committed |
| `npm run thumbs` | Card pictures for projects and case studies | `scripts/thumbnails.mjs`, screenshots in `scripts/thumbnails/` | `public/thumbs/` |
| `npm run og` | Social preview images | `work.ts`, site fonts | `public/og/` |
| `npm run videos` | Explainer videos | `explainers.ts` | `public/explainers/`, `explainerFiles.json` |
| `npm run resume` | Résumé PDF | `resume/resume.html` | `public/Joshua_Asoh_Resume.pdf` |
| `npm run indexnow` | Tells Bing which pages changed | The live sitemap | Nothing |

## Build your own copy

1. **Run it locally:** install Bun 1.2.15 and Node 22, then `bun install` and `bun run dev`.
2. **Make it yours:** replace the files in `src/data/`, then change the domain in `src/data/site.ts`, `scripts/prerender.mjs`, `scripts/indexnow.mjs`, `index.html`, and `wrangler.jsonc`.
3. **Host it:** connect the repo to Cloudflare Workers with the build command `bun install --frozen-lockfile && bun run build`. `wrangler.jsonc` has the rest.
4. **Add the backend (optional):** follow [the AWS guide](aws/contact-backend.md#setting-it-up-one-time-about-30-minutes), about 30 minutes. Without it, the form opens the visitor's email app.
5. **Regenerate the media:** `npm run og` and `npm run videos`.

## Questions I'd expect

**Why two clouds?** Each does what it's best at. Cloudflare serves static files worldwide for free, with a preview for every pull request. AWS is where I wanted hands-on depth with IAM, serverless, and Terraform.

**Why DynamoDB and not Postgres?** The only operations are "add a message", "list them", and "delete one". There's nothing to join, and an on-demand table costs nothing while idle.

**What happens if AWS goes down?** The site stays up, because pages don't depend on it. The form falls back to email, `/status` says it can't load, and the inbox is unavailable until AWS returns.

**What does it cost?** About $0–1 a month on AWS, with a budget alert at 80% of $5.

**What would break first under heavy traffic?** Not the pages. The API would start refusing requests at 2 per second, which is deliberate: it caps the bill, and the form then falls back to email.

**What would you do differently next?** Add the SQS queue if volume ever justified it, move videos to object storage if the repository grows, and give the deploy role tighter per-resource permissions.
