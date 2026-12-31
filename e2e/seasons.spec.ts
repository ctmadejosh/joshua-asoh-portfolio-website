import { expect, test, type Page } from "@playwright/test";
import { themeFor } from "../src/data/seasons";
import { newYearAt } from "../src/lib/newYear";
import { latestNews } from "../src/data/changelogs";
import { fakeLiveServices } from "./fakes";

/** The New Year opening, the countdown, the seasonal backdrop and "What's new". */

const dialog = (page: Page) => page.getByRole("dialog", { name: /2027/ });

/** The other tests run with the opening turned off (playwright.config.ts). */
test.describe("New Year opening", () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test("plays on a first visit, lifts from its button, and doesn't play again", async ({ page }) => {
    await fakeLiveServices(page);
    await page.clock.install({ time: new Date("2026-12-31T15:00:00") });
    await page.goto("/");
    await expect(dialog(page).getByRole("timer")).toBeVisible();
    await dialog(page).getByRole("button", { name: "Go to the site" }).click();
    await page.clock.runFor(1000);
    await expect(dialog(page)).toHaveCount(0);
    await expect(page.getByRole("button", { name: /^Play video/ })).toBeInViewport();

    await page.reload();
    await expect(page.getByRole("button", { name: "Watch the fireworks" })).toBeVisible();
    await expect(dialog(page)).toHaveCount(0);
    await expect(page.locator("html[data-opening]")).toHaveCount(0);
    await page.getByRole("button", { name: "Watch the fireworks" }).click();
    await expect(dialog(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await page.clock.runFor(1000);
    await expect(dialog(page)).toHaveCount(0);
  });

  test("lifts by itself", async ({ page }) => {
    await fakeLiveServices(page);
    await page.clock.install({ time: new Date("2026-12-31T15:00:00") });
    await page.goto("/");
    await expect(dialog(page)).toBeVisible();
    await page.clock.runFor(9000);
    await expect(dialog(page)).toHaveCount(0);
  });

  test("turns into the greeting at midnight", async ({ page }) => {
    await fakeLiveServices(page);
    await page.clock.install({ time: new Date("2026-12-31T23:59:50") });
    await page.goto("/");
    await expect(dialog(page).getByRole("timer")).toBeVisible();
    await page.clock.runFor(11_000);
    await expect(page.getByRole("dialog", { name: "Happy New Year 2027" })).toBeVisible();
    await page.clock.runFor(9000);
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByRole("note", { name: "Seasonal greeting" })).toContainText("Welcome to 2027.");
  });

  test("stays away with reduced motion, on other pages, and the rest of the year", async ({ page }) => {
    await fakeLiveServices(page);
    await page.clock.install({ time: new Date("2026-12-31T15:00:00") });
    await page.goto("/projects");
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator("html[data-opening]")).toHaveCount(0);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.getByRole("note", { name: "Seasonal greeting" }).getByRole("timer")).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Watch the fireworks" })).toHaveCount(0);

    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.clock.setSystemTime(new Date("2027-04-10T15:00:00"));
    await page.goto("/");
    await expect(page.locator("h1").first()).toBeVisible();
    await expect(page.locator("html[data-opening]")).toHaveCount(0);
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });
});

test("every day has a theme, and holidays use their own", () => {
  const on = (date: string) => themeFor(new Date(`${date}T12:00:00`)).id;
  expect(["2026-12-10", "2027-01-20", "2027-03-01", "2027-06-01", "2027-07-04", "2027-09-01", "2027-11-30"].map(on)).toEqual([
    "winter", "winter", "spring", "summer", "independence-day", "autumn", "autumn",
  ]);
  expect(on("2026-12-31")).toBe("new-year");
  expect(newYearAt(new Date("2026-12-31T23:59:59"))).toEqual({ year: 2027, phase: "before" });
  expect(newYearAt(new Date("2027-01-01T00:00:00"))).toEqual({ year: 2027, phase: "after" });
  expect(newYearAt(new Date("2027-01-04T00:00:00"))).toBeNull();
});

test("the backdrop can be paused, and stays paused", async ({ page }) => {
  await fakeLiveServices(page);
  await page.goto("/?season=winter");
  await page.getByRole("button", { name: "Pause the snow" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Play the snow" })).toBeVisible();
});

test("What's new lists the latest change to each project", async ({ page }) => {
  await page.goto("/");
  const section = page.getByRole("region", { name: "What's new" });
  for (const { slug, change } of latestNews(3)) {
    await expect(section.locator(`a[href="/projects/changelog/${slug}"]`)).toContainText(change.title);
  }
});
