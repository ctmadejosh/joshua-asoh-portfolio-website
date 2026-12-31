import { expect, test, type Page } from "@playwright/test";
import { projects } from "../src/data/projects";
import { caseStudies } from "../src/data/work";
import { fakeLiveServices } from "./fakes";

/** The home page's stacks of cards (src/components/site/CardDeck.tsx). */

const deck = (page: Page, name: string) => page.getByRole("region", { name });
// Playwright's roles don't account for `inert`, so ask for the card that isn't.
const topCard = (page: Page, name: string) => deck(page, name).locator("li:not([inert]) a");
const own = "Made in my own time";

test("each stack goes through every card, one at a time", async ({ page }) => {
  await fakeLiveServices(page);
  await page.goto("/");
  const employers = caseStudies.filter((s) => !projects.some((p) => p.caseStudy === s.slug)).length - 1;
  for (const [name, count] of [["More work", employers], [own, projects.length]] as const) {
    const links = new Set<string>();
    const next = deck(page, name).getByRole("button", { name: /^Next/ });
    for (let i = 1; i <= count; i++) {
      await expect(deck(page, name).getByText(`${i} of ${count}`)).toBeVisible();
      const card = topCard(page, name);
      await expect(card).toHaveCount(1);
      links.add((await card.getAttribute("href"))!);
      if (i < count) await next.click();
    }
    expect(links.size).toBe(count);
    await expect(deck(page, name).getByText(`${count} of ${count}`)).toBeVisible();
    await expect(next).toHaveAttribute("aria-disabled", "true");
  }
});

test("dragging moves through the stack without opening a card, and a click opens it", async ({ page, isMobile }) => {
  test.skip(isMobile, "the touch version is below");
  await fakeLiveServices(page);
  await page.goto("/");
  const stack = deck(page, own).getByRole("list");
  const drag = async (by: number) => {
    await stack.scrollIntoViewIfNeeded();
    const box = (await stack.boundingBox())!;
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + by, y, { steps: 6 });
    await page.mouse.up();
  };
  // The cards underneath can't take the keyboard's focus.
  const covered = deck(page, own).locator("li[inert] a").first();
  await covered.evaluate((el) => (el as HTMLElement).focus({ preventScroll: true }));
  await expect(covered).not.toBeFocused();
  await drag(-200);
  await expect(deck(page, own).getByText(/^2 of/)).toBeVisible();
  await drag(200);
  await expect(deck(page, own).getByText(/^1 of/)).toBeVisible();
  await drag(200);
  await expect(deck(page, own).getByText(/^1 of/)).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
  await topCard(page, own).click();
  await expect(page).toHaveURL(/\/work\/video-editing-workflow$/);
});

test("a finger swipe changes the card, and a tap opens it", async ({ page, isMobile }) => {
  test.skip(!isMobile, "needs a touch screen");
  await fakeLiveServices(page);
  await page.goto("/");
  const stack = deck(page, own).getByRole("list");
  await stack.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  const box = (await stack.boundingBox())!;
  const touch = await page.context().newCDPSession(page);
  const at = (dx: number) => [{ x: box.x + box.width * 0.7 + dx, y: box.y + box.height / 2 }];
  await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: at(0) });
  for (const dx of [-30, -80, -140, -180]) await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: at(dx) });
  await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect(deck(page, own).getByText(/^2 of/)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await topCard(page, own).tap();
  await expect(page).toHaveURL(/\/work\/muta-igbo$/);
});
