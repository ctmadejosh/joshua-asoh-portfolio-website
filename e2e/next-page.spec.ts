import { expect, test } from "@playwright/test";
import { NEXT_PAGES } from "../src/data/nextPages";
import { fakeLiveServices } from "./fakes";

for (const [from, next] of Object.entries(NEXT_PAGES)) {
  test(`${from} ends with a link to ${next.to}`, async ({ page }) => {
    await fakeLiveServices(page);
    await page.goto(from);
    const link = page.getByRole("link", { name: new RegExp(`^Next: ${next.label}`) });
    await expect(link).toHaveAttribute("href", next.to);
    await link.click();
    await expect(page).toHaveURL(new RegExp(`${next.to}$`));
  });
}

test("pages with their own ending get no extra Next link", async ({ page }) => {
  for (const path of ["/", "/about", "/contact", "/status", "/web-design", "/work/atlas-developer-platform"]) {
    await page.goto(path);
    await expect(page.getByRole("link", { name: /^Next: / })).toHaveCount(0);
  }
});
