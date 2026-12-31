import { expect, test, type Page } from "@playwright/test";
import { projects } from "../src/data/projects";
import { caseStudies } from "../src/data/work";
import { fakeLiveServices } from "./fakes";

/** The animated pictures on project and case study cards (src/components/tiles). */

const position = (page: Page, name: string) => page.locator(`[data-scene="${name}"] svg`).first();
const t = async (page: Page, name: string) => Number(await position(page, name).getAttribute("data-t"));

for (const [url, names] of [
  ["/projects", projects.map((p) => p.thumbnail)],
  ["/work", caseStudies.map((s) => s.slug)],
] as const) {
  test(`every picture on ${url} plays once and rests`, async ({ page }) => {
    test.slow();
    await fakeLiveServices(page);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(url);
    for (const name of names) await page.locator(`main img[src="/thumbs/${name}.jpg"]`).scrollIntoViewIfNeeded();
    for (const name of names) {
      await page.locator(`main img[src="/thumbs/${name}.jpg"]`).evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
      await expect(position(page, name)).toHaveAttribute("data-t", /^0\.[1-9]|^1/);
    }
    await expect(position(page, names[names.length - 1])).toHaveAttribute("data-t", "1.000", { timeout: 10_000 });
    expect(errors).toEqual([]);
  });
}

test("moving across a picture scrubs through it both ways", async ({ page, isMobile }) => {
  test.skip(isMobile, "scrubbing needs a mouse");
  await fakeLiveServices(page);
  await page.goto("/projects");
  const picture = page.locator('[data-scene="muta-igbo"]');
  await page.locator('main img[src="/thumbs/muta-igbo.jpg"]').evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  const box = (await picture.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.85, box.y + box.height / 2);
  await expect(picture).toContainText("Mgbede ọma");
  await page.mouse.move(box.x + box.width * 0.15, box.y + box.height / 2);
  await expect(picture).toContainText("Ụtụtụ ọma");
  await page.mouse.move(2, 2);
  await expect.poll(() => t(page, "muta-igbo"), { timeout: 10_000 }).toBe(1);
});

test("with reduced motion the pictures stay still", async ({ page }) => {
  await fakeLiveServices(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/projects");
  await page.locator('main img[src="/thumbs/muta-igbo.jpg"]').scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  await expect(page.locator("[data-scene]")).toHaveCount(0);
});

test("the home page shows every project of my own", async ({ page }) => {
  await fakeLiveServices(page);
  await page.goto("/");
  const section = page.getByRole("region", { name: "Made in my own time" });
  await expect(section.getByRole("listitem")).toHaveCount(projects.length);
  for (const project of projects) {
    const href = project.caseStudy ? `/work/${project.caseStudy}` : `/projects#${project.thumbnail}`;
    await expect(section.locator(`a[href="${href}"]`)).toContainText(project.short);
  }
});
