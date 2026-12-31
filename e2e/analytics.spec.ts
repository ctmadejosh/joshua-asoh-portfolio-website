import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

/** The admin page's Analytics tab embeds a private Data Studio report. */
test("embeds the report from a host the site's security policy allows", async ({ page }) => {
  await page.addInitScript(() =>
    sessionStorage.setItem("juasoh:inbox:token", JSON.stringify({ accessToken: "x", expiresAt: Date.now() + 3600_000 }))
  );
  await page.route("https://aws.juasoh.com/**", (route) => route.abort());
  await page.route("https://datastudio.google.com/**", (route) =>
    route.fulfill({ contentType: "text/html", body: "<p>Report</p>" })
  );
  await page.goto("/inbox#analytics");

  const src = (await page.getByTitle("Site analytics (Data Studio)").getAttribute("src")) ?? "";
  const { origin, pathname } = new URL(src);
  expect(pathname).toMatch(/^\/embed\/reporting\//);
  await expect(page.getByRole("link", { name: /Open the report/ })).toHaveAttribute("href", src.replace("/embed/", "/"));

  // `vite preview` doesn't send Cloudflare's headers, so read the rule itself.
  const frameSrc = readFileSync("dist/_headers", "utf8").match(/frame-src ([^;]+);/)?.[1].split(" ");
  expect(frameSrc).toContain(origin);
});
