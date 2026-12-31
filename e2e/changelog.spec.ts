import { expect, test } from "@playwright/test";
import { changelogs } from "../src/data/changelogs";
import { projects } from "../src/data/projects";

test("every changelog belongs to a public project and is in order", () => {
  for (const { slug, changes, repo, source } of changelogs) {
    expect(projects.map((p) => p.thumbnail), slug).toContain(slug);
    expect(changes.length, slug).toBeGreaterThan(0);
    // Either readers can open the code, or the page says why not.
    expect(Boolean(repo) !== Boolean(source), slug).toBe(true);

    const dates = changes.map((c) => c.date);
    expect(dates, slug).toEqual([...dates].sort().reverse());

    // A pull request is listed once.
    const prs = changes.flatMap((c) => c.prs ?? []);
    expect(prs.length, slug).toBe(new Set(prs).size);
  }
});

test("a visitor can get from a project to its changes and filter them", async ({ page }) => {
  await page.goto("/projects");
  const card = page.locator("article").filter({ has: page.getByRole("heading", { name: "This website", exact: true }) });
  await card.getByRole("link", { name: "See what's changed" }).click();
  await expect(page).toHaveURL(/\/projects\/changelog\/this-website$/);

  const log = changelogs.find((l) => l.slug === "this-website")!;
  const entries = page.locator("main ol > li").filter({ has: page.locator("time") });
  await expect(entries).toHaveCount(log.changes.length);

  const fixed = log.changes.filter((c) => c.kind === "Fixed");
  await page.getByRole("button", { name: `Fixed (${fixed.length})` }).click();
  await expect(entries).toHaveCount(fixed.length);
  await expect(page.getByRole("heading", { name: fixed[0].title })).toBeVisible();
});

test("the technical side is folded away until a visitor asks for it", async ({ page }) => {
  await page.goto("/projects/changelog/this-website");
  const log = changelogs.find((l) => l.slug === "this-website")!;
  const noted = log.changes.filter((c) => c.tech || c.tradeoff);
  const change = noted.find((c) => c.tech && c.tradeoff)!;
  const details = page.locator("main details");
  await expect(details).toHaveCount(noted.length);
  await expect(page.getByText(change.tradeoff!)).toBeHidden();

  await details.filter({ hasText: change.tradeoff! }).locator("summary").click();
  await expect(page.getByText(change.tech!)).toBeVisible();
  await expect(page.getByText(change.tradeoff!)).toBeVisible();

  await page.getByRole("button", { name: "Show all technical notes" }).click();
  await expect(page.locator("main details[open]")).toHaveCount(noted.length);
  await page.getByRole("button", { name: "Hide all technical notes" }).click();
  await expect(page.locator("main details[open]")).toHaveCount(0);
});

test("private projects say so and never link to their pull requests", async ({ page }) => {
  await page.goto("/projects/changelog/vns-caregivers-website");
  await expect(page.getByText("The code is private")).toBeVisible();
  await expect(page.locator('main a[href*="/pull/"]')).toHaveCount(0);
});

test("a case study shows its latest changes", async ({ page }) => {
  await page.goto("/work/metro-testing-website");
  const section = page.getByRole("region", { name: "What's changed lately" });
  await expect(section.locator("ol > li")).toHaveCount(3);
  await section.getByRole("link", { name: /See all/ }).click();
  await expect(page).toHaveURL(/\/projects\/changelog\/metro-testing-website$/);
});

test("the changelog index lists every project that has one", async ({ page }) => {
  await page.goto("/projects/changelog");
  await expect(page.locator('main a[href^="/projects/changelog/"]')).toHaveCount(changelogs.length);
});
