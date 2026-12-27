// Counts commits per day over the last year for the /coding page, from
// GitHub's public commit search, and writes src/data/github-activity.json.
//
// Counted: commits on the default branch of my public repositories, plus my
// own commits in other people's public repositories. Dependency bots are left
// out. Private and work repositories never appear (the search has `is:public`).
//
// Runs before every build. If GitHub can't be reached or rate-limits the
// request, it keeps the file that's already committed, so a build never fails
// because of it. Set GITHUB_TOKEN for a higher rate limit.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const USER = "ctmadejosh";
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "src", "data", "github-activity.json");
const DAYS = 371; // 53 weeks, so the graph's first column is full
const PAGE_SIZE = 100;
const MAX_PAGES = 10; // the search API returns at most 1,000 results

const day = (date) => date.toISOString().slice(0, 10);
const today = new Date();
const since = new Date(today.getTime() - (DAYS - 1) * 86_400_000);

async function search(query) {
  const headers = { Accept: "application/vnd.github+json", "User-Agent": "juasoh-site-build" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const items = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const url = `https://api.github.com/search/commits?q=${encodeURIComponent(query)}&per_page=${PAGE_SIZE}&page=${page}`;
    const res = await fetch(url, { headers, signal: AbortSignal.timeout(10_000) });
    if (!res.ok) throw new Error(`GitHub search answered ${res.status}`);
    const body = await res.json();
    items.push(...body.items);
    if (body.items.length < PAGE_SIZE || items.length >= body.total_count) break;
  }
  return items;
}

const isBot = (item) => {
  const login = item.author?.login ?? "";
  const name = item.commit?.author?.name ?? "";
  return login.endsWith("[bot]") || name.endsWith("[bot]");
};

try {
  const range = `author-date:>=${day(since)}`;
  const [mine, elsewhere] = await Promise.all([
    search(`user:${USER} is:public ${range}`),
    search(`author:${USER} is:public ${range}`),
  ]);
  const seen = new Set();
  const counts = {};
  for (const item of [...mine, ...elsewhere]) {
    if (seen.has(item.sha) || isBot(item)) continue;
    seen.add(item.sha);
    // The author's own calendar day, from the date's offset (not UTC).
    const date = item.commit.author.date.slice(0, 10);
    counts[date] = (counts[date] ?? 0) + 1;
  }
  const sorted = Object.fromEntries(Object.entries(counts).sort(([a], [b]) => a.localeCompare(b)));
  fs.writeFileSync(OUT, `${JSON.stringify({ user: USER, asOf: day(today), days: sorted }, null, 2)}\n`);
  console.log(`github-activity: ${seen.size} commits on ${Object.keys(sorted).length} days`);
} catch (err) {
  if (!fs.existsSync(OUT)) throw err;
  console.warn(`github-activity: kept the committed file (${err.message})`);
}
