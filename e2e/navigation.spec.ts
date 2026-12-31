import { expect, test } from "@playwright/test";
import { fakeLiveServices } from "./fakes";

/**
 * The main menu holds the five career pages; everything else (Notes, Resume,
 * Status, the websites page) is in the footer. What drops down under each
 * item, and the header's admin sign-in, are tested in menus.spec.ts.
 */

const MAIN_PAGES: [name: string, path: string][] = [
  ["About", "/about"],
  ["Work", "/work"],
  ["Projects", "/projects"],
  ["Experience", "/experience"],
  ["Contact", "/contact"],
];

const FOOTER_PAGES: [name: string, path: string][] = [
  ["Notes", "/notes"],
  ["Changelog", "/projects/changelog"],
  ["Resume", "/resume"],
  ["Status", "/status"],
  ["Websites for small businesses", "/web-design"],
  ["Privacy", "/privacy"],
];

test("every main page is in the menu and opens", async ({ page, isMobile }) => {
  await fakeLiveServices(page);
  await page.goto("/");
  for (const [name, path] of MAIN_PAGES) {
    if (isMobile) await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name, exact: true }).click();
    await expect(page.locator("h1").first()).toBeVisible();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
  }
});

test("the main menu has only the five career pages", async ({ page, isMobile }) => {
  await page.goto("/");
  if (isMobile) await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.getByRole("navigation", { name: "Main" });
  for (const [name] of FOOTER_PAGES) {
    await expect(menu.getByRole("list").first().getByRole("link", { name, exact: true })).toHaveCount(0);
  }
});

test("secondary pages are in the footer and open", async ({ page }) => {
  await fakeLiveServices(page);
  await page.goto("/");
  for (const [name, path] of FOOTER_PAGES) {
    await page.getByRole("navigation", { name: "Footer" }).getByRole("link", { name, exact: true }).click();
    await expect(page.locator("h1").first()).toBeVisible();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
  }
});

test("the admin sign-in is reachable from the footer", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("contentinfo").getByRole("link", { name: "Admin sign-in" }).click();
  await expect(page).toHaveURL(/\/inbox$/);
  await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
});

test("the admin link isn't followed by search engines", async ({ request }) => {
  const html = await (await request.get("/")).text();
  expect(html).toMatch(/<a[^>]*rel="nofollow"[^>]*href="\/inbox"|<a[^>]*href="\/inbox"[^>]*rel="nofollow"/);
});

test("signed in, the footer link says Admin", async ({ page }) => {
  await page.addInitScript(() =>
    sessionStorage.setItem("juasoh:inbox:token", JSON.stringify({ accessToken: "x", expiresAt: Date.now() + 3600_000 }))
  );
  await page.goto("/");
  await expect(page.getByRole("contentinfo").getByRole("link", { name: "Admin", exact: true })).toBeVisible();
});
