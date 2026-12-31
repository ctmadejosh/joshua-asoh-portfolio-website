import { expect, test } from "@playwright/test";
import { fakeVisitorTotals } from "./fakes";

/** Public visitor totals: the footer, and the cards of projects that have one. */
test("shows each site's total, and nothing for a site without one", async ({ page }) => {
  let requests = 0;
  page.on("request", (r) => r.url().endsWith("/stats") && requests++);
  await fakeVisitorTotals(page);
  await page.goto("/projects");
  await page.getByRole("contentinfo").scrollIntoViewIfNeeded();
  await expect(page.getByRole("contentinfo")).toContainText("1,204 visitors in the last 28 days");
  await page.locator("#muta-igbo").scrollIntoViewIfNeeded();
  await expect(page.locator("#muta-igbo")).toContainText("31 visitors in the last 28 days");
  await page.locator("#this-website").scrollIntoViewIfNeeded();
  await expect(page.locator("#this-website")).toContainText("1,204 visitors");
  await page.locator("#rosewood-rounds").scrollIntoViewIfNeeded();
  await expect(page.locator("#rosewood-rounds")).not.toContainText("visitors in the last");
  expect(requests).toBe(1);
});

test("the page is fine without the numbers", async ({ page }) => {
  await fakeVisitorTotals(page, null);
  const answered = page.waitForResponse("https://aws.juasoh.com/stats");
  await page.goto("/projects");
  await page.getByRole("contentinfo").scrollIntoViewIfNeeded();
  await answered;
  await expect(page.getByRole("heading", { name: "Rosewood Rounds" })).toBeVisible();
  await expect(page.getByText("visitors in the last")).toHaveCount(0);
});

test("a browser signed in to the admin page stops being counted", async ({ page, context, baseURL }) => {
  await context.addCookies([{ name: "_ga", value: "1", url: baseURL! }]);
  await page.addInitScript(() =>
    sessionStorage.setItem("juasoh:inbox:token", JSON.stringify({ accessToken: "x", expiresAt: Date.now() + 3600_000 }))
  );
  await page.route("https://aws.juasoh.com/**", (route) => route.abort());
  await page.goto("/inbox#sites");
  await expect(page.getByRole("tablist")).toBeVisible();
  expect((await context.cookies()).map((c) => c.name)).not.toContain("_ga");
  await page.goto("/about");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const off = () => page.evaluate(() => Object.entries(window).some(([k, v]) => k.startsWith("ga-disable-") && v === true));
  await expect.poll(off).toBe(true);
});
