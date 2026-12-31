import fs from "node:fs";
import { expect, test } from "@playwright/test";
import { projects } from "../src/data/projects";
import { caseStudies } from "../src/data/work";

/**
 * Everything the site claims should be backed by something a visitor can
 * open: public code or documentation on GitHub, or a plain reason why not.
 */
const REPO = "https://github.com/ctmadejosh/joshua-asoh-portfolio-website/blob/main/";
const isGitHub = (url: string) => url.startsWith("https://github.com/");

test("every project links to its code or documentation", () => {
  for (const project of projects) {
    expect((project.links ?? []).some((l) => isGitHub(l.url)), project.title).toBe(true);
  }
});

test("every case study links to GitHub or says why it can't", () => {
  for (const study of caseStudies) {
    expect((study.links ?? []).some((l) => isGitHub(l.url)) || Boolean(study.codeNote), study.slug).toBe(true);
  }
});

test("links into this repository's docs point at files that exist", () => {
  const urls = [...projects, ...caseStudies].flatMap((item) => (item.links ?? []).map((l) => l.url));
  for (const url of urls.filter((u) => u.startsWith(REPO))) {
    expect(fs.existsSync(url.slice(REPO.length)), url).toBe(true);
  }
});

test("a case study shows its links and the note about its code", async ({ page }) => {
  await page.goto("/work/muta-igbo");
  await expect(page.getByRole("link", { name: /How the app works, on GitHub/ })).toBeVisible();
  await expect(page.getByText("isn't in a public repository yet")).toBeVisible();
});

test("every project and case study has a thumbnail", async ({ page }) => {
  for (const name of [...projects.map((p) => p.thumbnail), ...caseStudies.map((s) => s.slug)]) {
    expect(fs.existsSync(`public/thumbs/${name}.jpg`), name).toBe(true);
  }
  await page.goto("/projects");
  await expect(page.locator('main article img[src^="/thumbs/"]')).toHaveCount(projects.length);
});
