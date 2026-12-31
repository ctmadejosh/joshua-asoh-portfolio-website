# Architecture maps drawn by Driftwood

[Driftwood](https://www.npmjs.com/package/@brignano/driftwood) is a free, MIT-licensed command-line tool that draws architecture diagrams from files. This site uses the npm package to draw an interactive map of each system, shown in the case study's Architecture section and at `/architecture/<name>/`.

| Map | Drawn from |
|---|---|
| [This website](https://juasoh.com/architecture/this-website/) | `architecture/this-website.yaml` and `wrangler.jsonc` |
| [Social planner](https://juasoh.com/architecture/social-planner/) | `architecture/social-planner.yaml` |
| [Mụta Igbo](https://juasoh.com/architecture/muta-igbo/) | `architecture/muta-igbo.yaml` |

## How it works

1. Each file in `architecture/` lists a system's parts, what talks to what, and a few requests to follow in plain English.
2. `npm run driftwood` checks each file and draws it. `npm run build` runs it first, so every deploy draws the maps again. The output is never committed.
3. `scripts/driftwood.mjs` uses Driftwood's `--public` mode, which leaves out ids, settings and addresses that aren't already public. It also moves the page's script into a file, because the site's security policy blocks inline scripts.

**What the maps are, and aren't.** They're drawn from a description kept with the code, not from what is running on AWS. A test (`e2e/driftwood.spec.ts`) fails if the website's description names something the Terraform code doesn't have, or misses a function, table, API, sign-in, alert topic, queue or bucket that it does. It doesn't check the arrows. The planner's and the Igbo app's code isn't in this repository, so their descriptions are checked by hand.

## Add another app

1. Add `architecture/<case study slug>.yaml`. Copy `social-planner.yaml` as a start. This repository is public, so describe only what the case study already says.
2. In `src/data/architecture.ts`, give that case study's entry a `driftwoodAlt`: one or two sentences saying what the picture shows, for screen readers.
3. Add the slug to `e2e/driftwood.spec.ts`, then run `npm run build` and the tests.

To see a map of any project without this site, run this in its folder. It reads Cloudflare, Docker Compose and Terraform state files, changes nothing, and writes a `driftwood-scan` folder:

```bash
npx @brignano/driftwood scan
```

## Updating Driftwood

The version is pinned in `package.json`. After changing it, run `npm run build` and the tests: the script stops with a message if the page Driftwood draws has changed shape.
