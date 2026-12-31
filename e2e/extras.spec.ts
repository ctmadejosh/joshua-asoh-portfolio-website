import { expect, test } from "@playwright/test";
import { fakeLiveServices } from "./fakes";

/** The seasonal note, the /coding page, and the keyboard shortcuts. */

test("the seasonal note shows for its season and stays closed once closed", async ({ page }) => {
  await fakeLiveServices(page);
  await page.goto("/?season=new-year");
  const note = page.getByRole("note", { name: "Seasonal greeting" });
  await expect(note).toContainText(/starts in|Happy New Year/);
  await note.getByRole("button", { name: "Close the seasonal greeting" }).click();
  await expect(note).toHaveCount(0);
});

test("the home page shows no seasonal note outside a season", async ({ page }) => {
  await fakeLiveServices(page);
  await page.clock.setFixedTime(new Date("2027-03-10T12:00:00"));
  await page.goto("/");
  await expect(page.locator("h1").first()).toBeVisible();
  await expect(page.getByRole("note", { name: "Seasonal greeting" })).toHaveCount(0);
});

test("the coding page draws a year of activity", async ({ page }) => {
  await fakeLiveServices(page);
  await page.goto("/coding");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("What I've been building in public");
  await expect(page.getByRole("img", { name: /Commits per day over the last year/ })).toBeVisible();
  expect(await page.locator("figure svg rect").count()).toBeGreaterThan(360);
});

test("? lists the shortcuts, and g then c opens the coding page", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard shortcuts are for keyboards");
  await fakeLiveServices(page);
  await page.goto("/");
  await expect(page.locator("h1").first()).toBeVisible();
  await page.keyboard.press("Shift+?");
  const dialog = page.getByRole("dialog", { name: "Keyboard shortcuts" });
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await page.keyboard.press("g");
  await page.keyboard.press("c");
  await expect(page).toHaveURL(/\/coding$/);
});

test("the footer button opens the shortcuts too", async ({ page }) => {
  await fakeLiveServices(page);
  await page.goto("/");
  await page.getByRole("contentinfo").getByRole("button", { name: /Keyboard shortcuts/ }).click();
  await expect(page.getByRole("dialog", { name: "Keyboard shortcuts" })).toBeVisible();
});

test("shortcuts stay quiet while typing", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard shortcuts are for keyboards");
  await fakeLiveServices(page);
  await page.goto("/contact");
  const box = page.getByRole("textbox").first();
  await box.click();
  await page.keyboard.type("gt?");
  await expect(box).toHaveValue("gt?");
  await expect(page).toHaveURL(/\/contact$/);
  await expect(page.getByRole("dialog", { name: "Keyboard shortcuts" })).toHaveCount(0);
});
