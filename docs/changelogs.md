# Changelogs

Each project on [juasoh.com](https://juasoh.com/projects/changelog) has a list of what changed, in plain English, with the technical side and the trade-offs folded underneath. The entries are in `src/data/changelogs.ts`.

**The rule:** whenever a project changes, it gets an entry.

- **This website:** add the entry in the same pull request.
- **Another project:** add it here in a small pull request after the change is live.

## Writing an entry

```ts
{
  date: "2026-12-30", kind: "New", title: "30-second explainer videos", note: "The home page and each case study got a short narrated video.", prs: [57],
  tech: "A script narrates, films and encodes each video. A video only downloads when you press play.",
  tradeoff: "Making them ahead of time added 16 MB to the repo.",
},
```

| Field | What goes in it |
|---|---|
| `date` | The day it was merged or released, Connecticut time |
| `kind` | `New`, `Improved`, `Fixed` or `Behind the scenes` |
| `title` | What changed, in a few words a visitor would use |
| `note` | One or two sentences on what's different and why it matters |
| `tech` | How it works and why it was built that way, in one to three sentences for an engineer |
| `tradeoff` | What the choice cost, or what was turned down and why |
| `prs` | The pull request numbers. Several small ones can share an entry |

**`note` stays in plain English.** `tech` and `tradeoff` sit under it, closed until someone opens them. Fill in both for every new feature, fix or design choice. Leave them out for wording changes and routine updates.

**A good trade-off names both sides:** "The free numbers are estimates, not the final bill", not "We considered several options". Only write a reason that's on record in the pull request, the docs or the code. If nobody wrote it down, leave it out.

Entries go newest first. Pull request numbers become links only when the changelog has a `repo`, which means the code is public. Otherwise set `source` to say where the entries come from.

**Leave out:** people's names, private addresses, security weaknesses (including limits an attacker could use), and any project that isn't on `/projects`. This file is public even when the project isn't.

A new project's changelog uses its `thumbnail` name from `src/data/projects.ts` as its `slug`. Its page, sitemap entry and links are then made for you.

## Finding what's missing

This prints merged pull requests, to compare with `prs`:

```sh
gh api "repos/OWNER/REPO/pulls?state=closed&per_page=100" --jq '.[] | select(.merged_at) | "\(.number) \(.merged_at) \(.title)"'
```

`e2e/changelog.spec.ts` checks the order, that no pull request is listed twice, and that every changelog belongs to a public project.
