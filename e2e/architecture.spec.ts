import { expect, test, type Locator } from "@playwright/test";
import { getArchitecture } from "../src/data/architecture";

/** Labels don't wrap, so each one has to stay inside its box, in both wordings. */
const overflowing = (drawing: Locator) =>
  drawing.evaluate((svg) =>
    [...svg.querySelectorAll<SVGGElement>("[data-node]")]
      .filter((g) => {
        const box = g.querySelector("rect")!.getBBox();
        return [...g.querySelectorAll("text")].some((t) => t.getBBox().x + t.getBBox().width > box.x + box.width - 4);
      })
      .map((g) => g.dataset.node)
  );

for (const slug of ["this-website", "social-planner", "muta-igbo"]) {
  const diagram = getArchitecture(slug)!;

  test(`${slug}: every journey uses parts and arrows that exist, and every part is used`, () => {
    const nodes = diagram.nodes.map((n) => n.id);
    const edges = diagram.edges.map((e) => e.id);
    for (const journey of diagram.journeys) {
      expect(nodes).toEqual(expect.arrayContaining(journey.nodes));
      expect(edges).toEqual(expect.arrayContaining(journey.edges));
    }
    expect(new Set(diagram.journeys.flatMap((j) => j.nodes))).toEqual(new Set(nodes));
    expect(new Set(diagram.journeys.flatMap((j) => j.edges))).toEqual(new Set(edges));
  });
}

test("the architecture diagram switches wording and traces a journey", async ({ page }) => {
  await page.goto("/work/this-website#architecture");
  const section = page.locator("#architecture");
  const drawing = section.getByRole("img", { name: /^Architecture diagram/ });
  await expect(drawing).toHaveCount(1); // only the one that fits this screen
  await expect(drawing.getByText("Front door")).toBeVisible();

  await page.evaluate(() => document.fonts.ready);
  expect(await overflowing(drawing)).toEqual([]);

  await section.getByRole("button", { name: "Technical" }).click();
  await expect(drawing.getByText("API Gateway")).toBeVisible();
  expect(await overflowing(drawing)).toEqual([]);

  const message = section.getByRole("button", { name: /POST \/contact/ });
  await message.click();
  await expect(message).toHaveAttribute("aria-pressed", "true");
  await expect(drawing.locator("[data-active]")).toHaveCount(5);
  await message.click();
  await expect(drawing.locator("[data-active]")).toHaveCount(0);
});

test("the social planner's diagram shows how an account is connected", async ({ page }) => {
  await page.goto("/work/social-planner#architecture");
  const section = page.locator("#architecture");
  const drawing = section.getByRole("img", { name: /^Architecture diagram/ });
  await page.evaluate(() => document.fonts.ready);
  expect(await overflowing(drawing)).toEqual([]);
  await section.getByRole("button", { name: "Technical" }).click();
  expect(await overflowing(drawing)).toEqual([]);
  await section.getByRole("button", { name: "OAuth connect" }).click();
  await expect(drawing.locator("[data-active]")).toHaveCount(6);
  await section.getByRole("button", { name: "Plain English" }).click();
  await expect(section.getByRole("button", { name: "I connect an account" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("heading", { name: /How my accounts connect/ })).toBeVisible();
});

test("the Igbo app's diagram fits its labels and traces a translation", async ({ page }) => {
  await page.goto("/work/muta-igbo#architecture");
  const section = page.locator("#architecture");
  const drawing = section.getByRole("img", { name: /^Architecture diagram/ });
  await page.evaluate(() => document.fonts.ready);
  expect(await overflowing(drawing)).toEqual([]);
  await section.getByRole("button", { name: "Technical" }).click();
  expect(await overflowing(drawing)).toEqual([]);
  await section.getByRole("button", { name: "Fallback" }).click();
  await expect(drawing.locator("[data-active]")).toHaveCount(5);
});
