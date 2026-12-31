# Changelogs

Each project on [juasoh.com](https://juasoh.com/projects/changelog) has a list of what changed, in plain English. The entries are in `src/data/changelogs.ts`.

**The rule:** whenever a project changes, it gets an entry.

- **This website:** add the entry in the same pull request.
- **Another project:** add it here in a small pull request after the change is live.

## Writing an entry

```ts
{ date: "2026-12-30", kind: "New", title: "30-second explainer videos", note: "The home page and each case study got a short narrated video.", prs: [57] },
```

| Field | What goes in it |
|---|---|
| `date` | The day it was merged or released, Connecticut time |
| `kind` | `New`, `Improved`, `Fixed` or `Behind the scenes` |
| `title` | What changed, in a few words a visitor would use |
| `note` | One or two sentences on what's different and why it matters |
| `prs` | The pull request numbers. Several small ones can share an entry |

Entries go newest first. Pull request numbers become links only when the changelog has a `repo`, which means the code is public. Otherwise set `source` to say where the entries come from.

**Leave out:** people's names, private addresses, security weaknesses, and any project that isn't on `/projects`. This file is public even when the project isn't.

A new project's changelog uses its `thumbnail` name from `src/data/projects.ts` as its `slug`. Its page, sitemap entry and links are then made for you.

## Finding what's missing

This prints merged pull requests, to compare with `prs`:

```sh
gh api "repos/OWNER/REPO/pulls?state=closed&per_page=100" --jq '.[] | select(.merged_at) | "\(.number) \(.merged_at) \(.title)"'
```

`e2e/changelog.spec.ts` checks the order, that no pull request is listed twice, and that every changelog belongs to a public project.
