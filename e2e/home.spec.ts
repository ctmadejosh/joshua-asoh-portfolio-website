import { expect, test } from "@playwright/test";
import { tours } from "../src/data/tours";
import { fakeLiveServices } from "./fakes";

test("the video is on the first screen and plays from its button", async ({ page }) => {
  await page.goto("/");
  const play = page.getByRole("button", { name: /^Play video/ });
  await expect(play).toBeInViewport();
  await play.click();
  await expect(play).toHaveCount(0);
  await expect(page.locator("video")).toHaveAttribute("controls", "");
});

test("each kind of visitor gets their own route", async ({ page }) => {
  await page.goto("/");
  const picker = page.getByRole("region", { name: "What brings you here?" });
  await expect(picker.getByRole("button", { name: "I'm hiring" })).toHaveAttribute("aria-pressed", "true");
  for (const tour of tours) {
    await picker.getByRole("button", { name: tour.label }).click();
    await expect(picker.getByText(tour.intro)).toBeVisible();
    await expect(picker.getByRole("listitem")).toHaveCount(tour.stops.length);
  }
});

for (const tour of tours) {
  test(`the "${tour.label}" route leads from stop to stop`, async ({ page }) => {
    await fakeLiveServices(page);
    await page.goto("/");
    await page.getByRole("button", { name: tour.label }).click();
    await page.getByRole("region", { name: "What brings you here?" }).getByRole("link").first().click();
    for (const [i, stop] of tour.stops.entries()) {
      await expect(page).toHaveURL(new RegExp(`${stop.to}$`));
      const next = page.getByRole("link", { name: /^Next stop/ });
      if (i === tour.stops.length - 1) await expect(next).toHaveCount(0);
      else {
        await expect(page.getByRole("link", { name: /^Next case study/ })).toHaveCount(0);
        await next.click();
      }
    }
  });
}

test("the headline results are on Work, each linked to its case study", async ({ page }) => {
  await page.goto("/work");
  const results = page.getByRole("region", { name: "Results at a glance" });
  await expect(results.getByRole("link", { name: /See how$/ })).toHaveCount(4);
  await results.getByRole("link").first().click();
  await expect(page).toHaveURL(/\/work\/atlas-developer-platform$/);
});
