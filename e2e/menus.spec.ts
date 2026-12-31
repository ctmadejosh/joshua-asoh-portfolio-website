import { expect, test, type Page } from "@playwright/test";
import { fakeLiveServices } from "./fakes";

/** The header's drop-down menus and admin sign-in (src/data/menu.ts). */

const SECTIONS = ["About", "Work", "Projects", "Experience"];

const header = (page: Page) => page.getByRole("banner");
const arrow = (page: Page, name: string) => header(page).getByRole("button", { name: `${name} menu` });

const signIn = (page: Page) =>
  page.addInitScript(() =>
    sessionStorage.setItem("juasoh:inbox:token", JSON.stringify({ accessToken: "x", expiresAt: Date.now() + 3600_000 })),
  );

test("the Work menu lists every case study", async ({ page, isMobile }) => {
  await page.goto("/work");
  const studies = await page
    .locator('main a[href^="/work/"]')
    .evaluateAll((links) => links.map((a) => a.getAttribute("href")));
  expect(studies.length).toBeGreaterThan(0);
  if (isMobile) await page.getByRole("button", { name: "Open menu" }).click();
  await arrow(page, "Work").click();
  for (const href of new Set(studies)) await expect(header(page).locator(`a[href="${href}"]`)).toBeVisible();
});

test("every menu link leads to a page and a section that exist", async ({ page, isMobile }) => {
  await fakeLiveServices(page);
  await page.goto("/");
  const hrefs = new Set<string>();
  if (isMobile) await page.getByRole("button", { name: "Open menu" }).click();
  for (const name of SECTIONS) {
    await arrow(page, name).click();
    const links = header(page).locator(`[id$="menu-${name.toLowerCase()}"] a`);
    await expect(links.first()).toBeVisible();
    for (const href of await links.evaluateAll((all) => all.map((a) => a.getAttribute("href")!))) hrefs.add(href);
  }
  for (const href of hrefs) {
    await page.goto(href);
    await expect(page.locator("h1").first()).not.toHaveText(/not found|doesn't exist/i);
    const id = href.split("#")[1];
    if (id) await expect(page.locator(`main [id="${id}"]`), href).toHaveCount(1);
  }
});

test.describe("desktop", () => {
  test.skip(({ isMobile }) => isMobile, "hover menus are for a mouse");

  test("a menu opens on hover, survives a click on its arrow, and closes after leaving", async ({ page }) => {
    await page.goto("/");
    await header(page).getByRole("link", { name: "Work", exact: true }).hover();
    const link = header(page).getByRole("link", { name: /^ATLAS/ });
    await expect(link).toBeVisible();
    await arrow(page, "Work").click();
    await expect(link).toBeVisible();
    // Crossing into the panel keeps it open.
    await link.hover();
    await page.waitForTimeout(400);
    await expect(link).toBeVisible();
    await page.mouse.move(640, 700);
    await expect(link).toBeHidden();
  });

  test("the label is still a link, and following a link closes the menu", async ({ page }) => {
    await page.goto("/");
    await header(page).getByRole("link", { name: "Projects", exact: true }).hover();
    await header(page).getByRole("link", { name: /^AgentFlow/ }).click();
    await expect(page).toHaveURL(/\/projects#agentflow$/);
    await expect(header(page).getByRole("link", { name: /^AgentFlow/ })).toBeHidden();
    await expect(page.locator("#agentflow")).toBeInViewport();
  });

  test("works from the keyboard", async ({ page }) => {
    await page.goto("/");
    await arrow(page, "Work").focus();
    await page.keyboard.press("Enter");
    await expect(arrow(page, "Work")).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Tab");
    await expect(header(page).getByRole("link", { name: "All case studies" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(arrow(page, "Work")).toHaveAttribute("aria-expanded", "false");
    await expect(arrow(page, "Work")).toBeFocused();
    // Tabbing past the end closes it too.
    await page.keyboard.press("Enter");
    await header(page).getByRole("link", { name: "Contact", exact: true }).focus();
    await expect(arrow(page, "Work")).toHaveAttribute("aria-expanded", "false");
  });

  for (const width of [768, 1024, 1280]) {
    test(`the admin sign-in is on the right of the header at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/");
      const link = header(page).getByRole("link", { name: "Admin sign-in" });
      await expect(link).toBeVisible();
      expect((await link.boundingBox())!.x).toBeGreaterThan(width / 2);
      // Nothing in the bar wraps, overlaps or runs off the page.
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      const theme = (await page.getByRole("button", { name: /Switch to/ }).boundingBox())!;
      expect(theme.x + theme.width).toBeLessThanOrEqual((await link.boundingBox())!.x);
      if (width >= 1024) {
        const contact = (await header(page).getByRole("link", { name: "Contact", exact: true }).boundingBox())!;
        const search = (await header(page).getByRole("button", { name: /^Search/ }).locator("visible=true").boundingBox())!;
        expect(contact.x + contact.width).toBeLessThanOrEqual(search.x);
      }
      await link.click();
      await expect(page).toHaveURL(/\/inbox$/);
    });
  }

  test("signed in, the header has an Admin menu that switches sections", async ({ page }) => {
    await signIn(page);
    await page.route("https://aws.juasoh.com/**", (route) => route.fulfill({ json: {} }));
    await page.goto("/");
    await header(page).getByRole("link", { name: "Admin", exact: true }).hover();
    await header(page).getByRole("link", { name: "Analytics" }).click();
    await expect(page.getByRole("tab", { name: "Analytics" })).toHaveAttribute("aria-selected", "true");
    // Already on the page: the menu still switches.
    await arrow(page, "Admin").click();
    await expect(header(page).getByRole("button", { name: "Sign out" })).toBeVisible();
    await header(page).getByRole("link", { name: "Messages" }).click();
    await expect(page.getByRole("tab", { name: "Messages" })).toHaveAttribute("aria-selected", "true");
  });
});

test.describe("phone", () => {
  test.skip(({ isMobile }) => !isMobile, "the unfolding menu is for phones");

  test("sections unfold with a tap, one at a time, and links close the menu", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).tap();
    await arrow(page, "Projects").tap();
    await expect(header(page).getByRole("link", { name: /^AgentFlow/ })).toBeVisible();
    await arrow(page, "Work").tap();
    await expect(header(page).getByRole("link", { name: /^AgentFlow/ })).toBeHidden();
    await header(page).getByRole("link", { name: /^ATLAS/ }).tap();
    await expect(page).toHaveURL(/\/work\/atlas-developer-platform$/);
    await expect(page.getByRole("button", { name: "Open menu" })).toBeVisible();
  });

  test("the admin sign-in is in the menu", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).tap();
    await header(page).getByRole("link", { name: "Admin sign-in" }).tap();
    await expect(page).toHaveURL(/\/inbox$/);
  });
});
