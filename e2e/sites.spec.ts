import { expect, test, type Page } from "@playwright/test";

/** The admin page's Sites tab, with the private API faked. The addresses here
 * are made up on purpose: this repository is public. */
const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "authorization, content-type",
  "access-control-allow-methods": "GET, POST, DELETE",
};

const demo = { host: "demo-one.juasoh.com", name: "Demo one", note: "An example site", decision: "undecided", public_stats: false };
const traffic = {
  connected: true,
  days: 28,
  generated_at: "2026-12-30T15:00:00+00:00",
  sites: {
    "demo-one.juasoh.com": {
      views: 48,
      visitors: 21,
      visits: 40,
      engaged_visits: 30,
      previous_views: 30,
      previous_visitors: 14,
      daily_views: Array.from({ length: 28 }, (_, i) => (i * 7) % 5),
      pages: [{ label: "/", count: 40 }],
      sources: [{ label: "linkedin", count: 12 }],
    },
    "demo-two.juasoh.com": {
      views: 1, visitors: 1, visits: 1, engaged_visits: 0, previous_views: 0, previous_visitors: 0,
      daily_views: Array(28).fill(0), pages: [], sources: [],
    },
  },
};

async function openSites(page: Page, { trafficBody = traffic as object | null, status = 200 } = {}) {
  const saved: unknown[] = [];
  await page.addInitScript(() =>
    sessionStorage.setItem("juasoh:inbox:token", JSON.stringify({ accessToken: "x", expiresAt: Date.now() + 3600_000 }))
  );
  await page.route("https://aws.juasoh.com/**", (route) => {
    const request = route.request();
    if (request.method() === "OPTIONS") return route.fulfill({ status: 204, headers: CORS });
    if (request.url().endsWith("/traffic")) {
      return trafficBody
        ? route.fulfill({ status, headers: CORS, json: trafficBody })
        : route.fulfill({ status: 500, headers: CORS, json: { ok: false } });
    }
    if (request.method() === "POST") saved.push(...request.postDataJSON().sites);
    if (request.method() === "GET") return route.fulfill({ headers: CORS, json: { ok: true, sites: [demo] } });
    return route.fulfill({ headers: CORS, json: { ok: true } });
  });
  await page.goto("/inbox#sites");
  await expect(page.getByRole("heading", { name: "Demo one" })).toBeVisible();
  return saved;
}

test("lists each site with its link and visitors", async ({ page }) => {
  await openSites(page);
  await expect(page.getByRole("link", { name: "demo-one.juasoh.com" })).toHaveAttribute("href", "https://demo-one.juasoh.com");
  await expect(page.getByText("Visitors: up 50% on the 28 days before")).toBeVisible();
  await expect(page.getByText("25% left straight away (meets the goal of under 30%)")).toBeVisible();
  await page.getByText("Top pages and where visitors came from").click();
  await expect(page.getByText("linkedin")).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test("saves a decision, a site seen in analytics, and pasted lines", async ({ page }) => {
  const saved = await openSites(page);
  await page.getByRole("combobox").selectOption("show");
  await expect(page.getByRole("combobox")).toHaveValue("show");
  await page.getByRole("checkbox", { name: "Show visitor numbers publicly" }).click();
  await expect(page.getByRole("checkbox")).toBeChecked();
  await page.getByRole("button", { name: "Add demo-two.juasoh.com" }).click();
  await expect(page.getByText("2 sites")).toBeVisible();

  await page.getByRole("textbox").fill("https://Demo-Three.juasoh.com/x | Three | A note\n\ndemo-one.juasoh.com | Renamed");
  await page.getByRole("button", { name: "Add to the list" }).click();
  await expect(page.getByRole("heading", { name: "Renamed" })).toBeVisible();
  expect(saved).toEqual([
    { ...demo, decision: "show" },
    { ...demo, decision: "show", public_stats: true },
    { host: "demo-two.juasoh.com", name: "", note: "", decision: "undecided", public_stats: false },
    { host: "demo-three.juasoh.com", name: "Three", note: "A note", decision: "undecided", public_stats: false },
    { host: "demo-one.juasoh.com", name: "Renamed", note: "", decision: "show", public_stats: true },
  ]);
});

test("the list still works when analytics isn't connected or fails", async ({ page }) => {
  await openSites(page, { trafficBody: { connected: false, days: 28 } });
  await expect(page.getByRole("heading", { name: "Connect Google Analytics" })).toBeVisible();
  await page.unrouteAll();
  await openSites(page, { trafficBody: null });
  await page.reload();
  await expect(page.getByRole("alert")).toContainText("Google Analytics didn't answer");
});

test("no subdomain list is served to signed-out visitors", async ({ page }) => {
  const calls: string[] = [];
  // The footer's visitor total is public, and has its own tests in visitors.spec.ts.
  page.on("request", (r) => new URL(r.url()).hostname === "aws.juasoh.com" && !r.url().endsWith("/stats") && calls.push(r.url()));
  await page.goto("/inbox#sites");
  await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
  expect(calls).toEqual([]);
});

test("the sitemap lists only this site's own pages, never a subdomain", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  expect(urls.length).toBeGreaterThan(0);
  expect(urls.filter((url) => new URL(url).hostname !== "juasoh.com")).toEqual([]);
});
