import { expect, test } from "@playwright/test";
import { getArchitecture } from "../src/data/architecture";

const diagram = getArchitecture("this-website")!;

test("every journey uses parts and arrows that exist, and every part is used", () => {
  const nodes = diagram.nodes.map((n) => n.id);
  const edges = diagram.edges.map((e) => e.id);
  for (const journey of diagram.journeys) {
    expect(nodes).toEqual(expect.arrayContaining(journey.nodes));
    expect(edges).toEqual(expect.arrayContaining(journey.edges));
  }
  expect(new Set(diagram.journeys.flatMap((j) => j.nodes))).toEqual(new Set(nodes));
  expect(new Set(diagram.journeys.flatMap((j) => j.edges))).toEqual(new Set(edges));
});

test("the architecture diagram switches wording and traces a journey", async ({ page }) => {
  await page.goto("/work/this-website#architecture");
  const section = page.locator("#architecture");
  const drawing = section.getByRole("img", { name: /^Architecture diagram/ });
  await expect(drawing).toHaveCount(1); // only the one that fits this screen
  await expect(drawing.getByText("Front door")).toBeVisible();

  // Labels don't wrap, so check that each one stays inside its box, in both wordings.
  const overflowing = () =>
    drawing.evaluate((svg) =>
      [...svg.querySelectorAll<SVGGElement>("[data-node]")]
        .filter((g) => {
          const box = g.querySelector("rect")!.getBBox();
          return [...g.querySelectorAll("text")].some((t) => t.getBBox().x + t.getBBox().width > box.x + box.width - 4);
        })
        .map((g) => g.dataset.node)
    );
  await page.evaluate(() => document.fonts.ready);
  expect(await overflowing()).toEqual([]);

  await section.getByRole("button", { name: "Technical" }).click();
  await expect(drawing.getByText("API Gateway")).toBeVisible();
  expect(await overflowing()).toEqual([]);

  const message = section.getByRole("button", { name: /POST \/contact/ });
  await message.click();
  await expect(message).toHaveAttribute("aria-pressed", "true");
  await expect(drawing.locator("[data-active]")).toHaveCount(5);
  await message.click();
  await expect(drawing.locator("[data-active]")).toHaveCount(0);
});
