# juasoh.com

The source of [juasoh.com](https://juasoh.com), the portfolio of Joshua Asoh, a platform engineer at The Hartford. It's built and run like a small production service: pre-rendered pages, a serverless backend, infrastructure as code, and tests on every change.

## How it works, in one minute

- **Pages:** React and TypeScript, rendered to static HTML at build time and served by Cloudflare Workers. There's no web server.
- **Content:** typed data files in `src/data/`. There's no CMS or database behind the pages.
- **Backend:** the contact form, private inbox, and status page call an API on AWS (API Gateway → Lambda in Python → DynamoDB and SES).
- **Infrastructure:** all AWS resources are in Terraform (`infra/`), deployed by GitHub Actions with short-lived credentials.
- **Caching:** pages are cached by Cloudflare and rechecked by the browser on each visit. Status data is cached for 60 seconds.
- **Queues:** none, on purpose. Messages are saved before they're emailed, so nothing is lost if email fails.
- **Videos:** 30-second explainers generated from scripts in `src/data/explainers.ts`.

```mermaid
flowchart LR
    D[src/data + React] -- "build: pre-render" --> C[Cloudflare Workers] --> B[Browser]
    B -- "contact, status, inbox" --> G[API Gateway] --> L[Lambda] --> DB[(DynamoDB)] & S[SES] & W[(CloudWatch)]
```

## Documentation

| Read this | To learn |
|---|---|
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | The whole system end to end: data flow, storage, caching, security, trade-offs, and how to build your own copy |
| [docs/aws/contact-backend.md](docs/aws/contact-backend.md) | Every AWS service, why it's there, what it costs, and how to set it up |
| [docs/aws/security-model.md](docs/aws/security-model.md) | Who can reach what on AWS and GitHub, and why each permission exists |
| [docs/explainer-videos.md](docs/explainer-videos.md) | How the videos are generated, and how to make one for a new case study |
| [docs/share-links.md](docs/share-links.md) | Links to post, and how visits are attributed |
| [docs/projects/](docs/projects/README.md) | How each of my other projects works: data flow, storage, security, trade-offs |

## Tech stack

| Layer | Tools |
|---|---|
| Front end | React 18, TypeScript, Vite, Tailwind CSS, a few Radix components |
| Hosting | Cloudflare Workers (static assets) |
| Backend | AWS API Gateway, Lambda (Python 3.13), DynamoDB, SES, Cognito, EventBridge, CloudWatch |
| Infrastructure and delivery | Terraform, GitHub Actions, Checkov, CodeQL |
| Tests | Playwright, Lighthouse, Python `unittest` |
| Media | Playwright, ffmpeg, Kokoro text-to-speech |

## Case study videos
Two case studies open with a short narrated overview and have a longer technical video further down. They're made from code: [`videos/README.md`](videos/README.md) explains how to change one or add one for another project.

## Getting Started
1. **Clone the repository:**
   ```sh
   git clone https://github.com/ctmadejosh/joshua-asoh-portfolio-website.git
   cd joshua-asoh-portfolio-website
   ```
2. **Install dependencies:**
   ```sh
   bun install
   ```
3. **Start the development server:**
   ```sh
   bun run dev
   ```
   The site will be available at `http://localhost:8080` by default.

## Development
- Browser entry: `src/main.tsx` (hydrates pre-rendered HTML; renders from scratch in `bun run dev`)
- Pre-render entry: `src/entry-server.tsx`, run by `scripts/prerender.mjs`
- Routes: `src/App.tsx`; pages in `src/pages/`; shared layout and UI in `src/components/site/`
- Content: `src/data/` (`work.ts` case studies, `projects.ts`, `experience.ts`, `site.ts`). Headline numbers live once in `proofPoints` in `site.ts`.
- Styles and design tokens (light and dark): `src/index.css`, `tailwind.config.ts`

## Tests and checks
Every pull request runs these in GitHub Actions; the site ones are in `.github/workflows/site.yml`.

| Check | What it covers | Run it locally |
|---|---|---|
| Lint | ESLint over the app | `bun run lint` |
| Type check | TypeScript across `src/` (Vite builds don't check types) | `bun run typecheck` |
| Browser tests (Playwright, `e2e/`) | Every sitemap page loads with real pre-rendered HTML, no errors and no sideways scroll, on desktop and phone; the contact form (API faked); the 404 page; analytics off outside juasoh.com; `/inbox` hidden from search | `bun run build && bun run test:e2e` |
| Lighthouse (`lighthouserc.json`) | Accessibility, best practices and SEO must stay high; performance warns only | `npx @lhci/cli@0.15.1 autorun` after a build |
| Lambda tests, Terraform, Checkov | The AWS backend (`contact-backend.yml`) | see `docs/aws/contact-backend.md` |
| CodeQL (`codeql.yml`) | Security scan of TypeScript, Python and the workflows | runs on GitHub |
| Dependabot (`.github/dependabot.yml`) | Weekly update PRs for packages, Actions and Terraform providers | runs on GitHub |
| Dependency review (`dependency-review.yml`) | Fails a PR that adds a package with a known high or critical vulnerability | runs on GitHub |
| Copilot code review | An independent AI review of each PR, guided by `.github/copilot-instructions.md` | enabled in the repo's rulesets |

## SEO
`bun run build` builds the client, then pre-renders every route to its own HTML file
(`dist/work.html`, `dist/work/<slug>.html`, …) with that page's title, description, canonical
URL, Open Graph tags, and JSON-LD (ProfilePage/Person on home, Article on case studies,
BreadcrumbList on inner pages). It also writes `dist/sitemap.xml` from the route list and a
`dist/404.html` that Cloudflare serves with a real 404 status. Add a case study to
`src/data/work.ts` and it gets a page, sitemap entry, and metadata automatically.

Social preview cards (the image iMessage, LinkedIn, and X show for a link) are in `public/og/`,
one for the home page and one per case study. Regenerate them with `npm run og` (needs Playwright)
after changing a case study's title, and bump `OG_VERSION` in `src/data/og.ts` when the look
changes, so apps that cached the old image fetch the new one.

## Explainer videos
Each case study and the home page has a video of about 30 seconds, made from a script in
`src/data/explainers.ts`. After changing a script, run `npm run videos -- <slug>` and commit the
result; a test fails if a video no longer matches its script. See
[docs/explainer-videos.md](docs/explainer-videos.md).

## Changelogs
Each project has a plain-English list of what changed, with technical notes and trade-offs underneath, from `src/data/changelogs.ts`. Every pull
request here adds an entry. See [docs/changelogs.md](docs/changelogs.md).

## Telling search engines
After a deploy with new or changed pages, run `npm run indexnow` to tell Bing (and DuckDuckGo
and Yahoo, which use Bing's index) to recrawl them; the key file is
`public/a98d7e4ee1b1de4c75822f84eb4c55e6.txt`. Google doesn't use IndexNow.

After the first deploy, submit `https://juasoh.com/sitemap.xml` in Google Search Console.

## Sharing links
Every link to juasoh.com you post should carry a source tag (`?utm_source=linkedin&utm_medium=profile`,
or the short `?ref=linkedin`), so Google Analytics and the contact form can tell where visitors came
from. Ready-to-paste links for LinkedIn, GitHub, the resume, and more are in
[docs/share-links.md](docs/share-links.md).

## Resume
`resume/resume.html` is the source of `public/Joshua_Asoh_Resume.pdf`. Edit the HTML, then run
`npm run resume` (needs Playwright) and commit both.

## Contact form backend (AWS)
The contact form posts to a serverless API on AWS at `https://aws.juasoh.com/contact`:
API Gateway → Lambda (Python) → DynamoDB + SES, with CloudWatch alarms, all in Terraform
(`infra/`) and deployed by GitHub Actions over OIDC. See
[docs/aws/contact-backend.md](docs/aws/contact-backend.md) for how it works and how to set it up.

## Analytics
Google Analytics 4 (property `G-G1XFK5MDXR`) runs only on juasoh.com and www.juasoh.com, never on
Cloudflare previews or localhost, so test traffic doesn't count. It loads only after a visitor
allows cookies. It sends one `page_view` per route
change plus `resume_download`, `contact_submit`, `email_copied`, `command_palette_open`, `explainer_play` and `explainer_complete`, and records
where each visit came from (see [docs/share-links.md](docs/share-links.md)). To test against another
property, build with `VITE_GA_MEASUREMENT_ID`.

The private admin page's **Sites** tab lists every subdomain with its visitors:
[docs/subdomain-analytics.md](docs/subdomain-analytics.md).

Changing that variable does nothing until the next build, so retry the latest build (or push to
`main`) afterwards. To check it took, search the live `/assets/index-*.js` bundle for the
measurement ID, or open the site and watch GA's *Reports → Realtime*.

## Deployment
The site is deployed to Cloudflare Workers (static assets) and served at [juasoh.com](https://juasoh.com). Pushing to `main` triggers a build (`bun install --frozen-lockfile && bun run build`) and deploy using `wrangler.jsonc`.

`package.json` pins `@swc/core` to 1.16.2 under `overrides`. Later 1.16 releases tried here unpack themselves into a cache folder when they load, and that fails on Cloudflare's build machine. Remove the pin once a newer version builds in a Cloudflare preview.

---

**Author:** Joshua Asoh

Live site: [juasoh.com](https://juasoh.com)
