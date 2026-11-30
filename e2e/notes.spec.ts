import { expect, test } from "@playwright/test";
import { notes } from "../src/data/notes";

test("/notes lists every note, newest first, each linking to its page", async ({ page }) => {
  await page.goto("/notes");
  const items = page.locator("main ol > li");
  await expect(items).toHaveCount(notes.length);
  for (const [i, note] of notes.entries()) {
    await expect(items.nth(i).getByRole("heading", { name: note.title })).toBeVisible();
    await expect(items.nth(i).locator(`a[href="${note.path}"]`)).toHaveCount(1);
  }
});

test("the RSS feed is valid and has an item per note", async ({ request, page }) => {
  const res = await request.get("/rss.xml");
  expect(res.status()).toBe(200);
  const xml = await res.text();
  expect(xml).toMatch(/^<\?xml version="1.0"/);
  expect(xml.match(/<item>/g)).toHaveLength(notes.length);
  for (const note of notes) expect(xml).toContain(`<link>https://juasoh.com${note.path}</link>`);

  // The browser's XML parser accepts it (no unescaped characters).
  await page.goto("/");
  const parseError = await page.evaluate(
    (text) => new DOMParser().parseFromString(text, "application/xml").querySelector("parsererror")?.textContent ?? null,
    xml
  );
  expect(parseError).toBeNull();

  // Every page advertises the feed for readers to discover.
  await expect(page.locator('link[rel="alternate"][type="application/rss+xml"]')).toHaveAttribute("href", "/rss.xml");
});
