import { expect, test } from "@playwright/test";

/** The first-visit cookie notice, and the matching switch on the privacy page. */
const gaCookies = async (context: import("@playwright/test").BrowserContext) =>
  (await context.cookies()).filter((c) => c.name.startsWith("_ga")).map((c) => c.name);

test("the notice leads to the privacy page and stays until it's answered", async ({ page }) => {
  await page.goto("/");
  const notice = page.getByRole("region", { name: "Cookies" });
  await notice.getByRole("link", { name: "How privacy works here" }).click();
  await expect(page).toHaveURL(/\/privacy$/);
  await expect(notice).toBeHidden();

  await page.goto("/about");
  await notice.getByRole("button", { name: "OK", exact: true }).click();
  await expect(notice).toBeHidden();
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(notice).toBeHidden();
});

test("turning cookies off deletes them, and the privacy page can turn them back on", async ({ page, context, baseURL }) => {
  await context.addCookies(["_ga", "_ga_TEST", "other"].map((name) => ({ name, value: "1", url: baseURL! })));
  await page.goto("/");
  await page.getByRole("button", { name: "Turn cookies off" }).click();
  await expect(page.getByRole("region", { name: "Cookies" })).toBeHidden();
  expect(await gaCookies(context)).toEqual([]);
  expect((await context.cookies()).map((c) => c.name)).toEqual(["other"]);

  await page.goto("/privacy");
  await expect(page.getByText("Analytics cookies are off")).toBeVisible();
  await page.getByRole("button", { name: "Turn them on" }).click();
  await expect(page.getByText("Analytics cookies are on")).toBeVisible();
});

test("the private inbox doesn't show the notice", async ({ page }) => {
  await page.goto("/inbox");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("region", { name: "Cookies" })).toBeHidden();
});
