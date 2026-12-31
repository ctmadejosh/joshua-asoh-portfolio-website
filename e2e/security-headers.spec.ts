import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { fakeLiveServices } from "./fakes";

/**
 * Security headers from public/_headers (Cloudflare applies them; `vite
 * preview` doesn't). These tests read the built dist/_headers and replay its
 * Content-Security-Policy on real pages, so a new script, font or API that the
 * policy would block fails here instead of in production.
 */

const headersFile = fs.readFileSync(path.join(process.cwd(), "dist", "_headers"), "utf8");
const siteHeaders = Object.fromEntries(
  headersFile
    .split("\n")
    .filter((line) => /^\s+[A-Za-z-]+:\s/.test(line))
    .map((line) => {
      const i = line.indexOf(":");
      return [line.slice(0, i).trim().toLowerCase(), line.slice(i + 1).trim()];
    })
);
const csp = siteHeaders["content-security-policy"] ?? "";

test("every response gets the security headers", () => {
  expect(siteHeaders["strict-transport-security"]).toMatch(/max-age=\d{7,}/);
  expect(siteHeaders["x-content-type-options"]).toBe("nosniff");
  expect(siteHeaders["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(siteHeaders["x-frame-options"]).toBe("DENY");
  expect(csp).toContain("frame-ancestors 'none'");
  expect(csp).toContain("object-src 'none'");
  // The build filled in the inline theme script's hash, and nothing loosened script-src.
  expect(csp).not.toContain("__INLINE_SCRIPT_HASHES__");
  expect(csp).toMatch(/script-src [^;]*'sha256-[A-Za-z0-9+/=]+'/);
  expect(csp).not.toMatch(/script-src [^;]*'unsafe-inline'/);
});

// upgrade-insecure-requests would turn the local http:// test server's own
// requests into https://, so it's left out here (it's harmless on juasoh.com).
const testCsp = csp.replace(/;\s*upgrade-insecure-requests/, "");

for (const url of ["/", "/work/this-website", "/contact", "/status", "/resume", "/notes", "/web-design", "/inbox", "/architecture/this-website/"]) {
  test(`${url} runs under the Content-Security-Policy`, async ({ page, baseURL }) => {
    await fakeLiveServices(page);
    await page.route(
      (u) => u.origin === new URL(baseURL!).origin,
      async (route) => {
        if (route.request().resourceType() !== "document") return route.fallback();
        const response = await route.fetch();
        await route.fulfill({ response, headers: { ...response.headers(), "content-security-policy": testCsp } });
      }
    );
    await page.addInitScript(() => {
      const w = window as unknown as { __cspViolations: string[] };
      w.__cspViolations = [];
      document.addEventListener("securitypolicyviolation", (e) =>
        w.__cspViolations.push(`${e.violatedDirective} ${e.blockedURI}`)
      );
    });

    await page.goto(url);
    await expect(page.locator("h1").first()).toBeVisible();
    if (url.startsWith("/architecture/")) {
      // Not part of the React app: Driftwood's own script ran if it can start a trace.
      await page.getByText("Trace a request").first().click();
      await expect(page.getByRole("button", { name: "Next" }).first()).toBeVisible();
    } else {
      // The theme script ran (it adds `js` when motion is allowed), so its hash matched.
      await expect.poll(() => page.evaluate(() => (window as unknown as { __appStarted?: boolean }).__appStarted)).toBeTruthy();
    }
    const violations = await page.evaluate(() => (window as unknown as { __cspViolations: string[] }).__cspViolations);
    expect(violations).toEqual([]);
  });
}
