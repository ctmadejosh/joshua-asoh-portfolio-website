import { expect, test } from "@playwright/test";
import { fakeLiveServices } from "./fakes";

/** Opening the site from a phone's home screen, without the browser's own buttons. */

test("the manifest makes the site open like an app, with icons that load", async ({ page, request }) => {
  await fakeLiveServices(page);
  await page.goto("/");
  const href = await page.locator('link[rel="manifest"]').getAttribute("href");
  const manifest = await (await request.get(href!)).json();
  expect(manifest).toMatchObject({ display: "standalone", start_url: "/", scope: "/" });

  const appleIcon = await page.locator('link[rel="apple-touch-icon"]').getAttribute("href");
  for (const src of [appleIcon!, ...manifest.icons.map((icon: { src: string }) => icon.src)]) {
    const response = await request.get(src);
    expect(response.headers()["content-type"], src).toBe("image/png");
  }
});

// The résumé page is left out: its PDF opens in a new window on purpose.
test("an architecture map has its own way back, since there may be no back button", async ({ page }) => {
  await fakeLiveServices(page);
  await page.goto("/architecture/this-website/");
  await page.getByRole("link", { name: "Back to the case study" }).click();
  await expect(page).toHaveURL(/\/work\/this-website#architecture$/);
});
