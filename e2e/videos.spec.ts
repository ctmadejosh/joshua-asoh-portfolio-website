import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { caseStudies } from "../src/data/work";
import worker from "../worker/index.js";

const withVideos = caseStudies.filter((study) => study.videos);

for (const study of withVideos) {
  test(`${study.slug}: both videos load, with captions and a transcript`, async ({ page, request }) => {
    await page.goto(`/work/${study.slug}`);
    const players = page.locator("video");
    await expect(players).toHaveCount(2);
    for (const name of Object.values(study.videos!)) {
      for (const ext of ["mp4", "vtt", "jpg"]) expect((await request.head(`/work/videos/${name}.${ext}`)).status()).toBe(200);
      expect(fs.statSync(path.join("dist/work/videos", `${name}.mp4`)).size).toBeLessThan(25 * 1024 * 1024);
    }
    // The technical video comes after the overview, inside a section.
    await expect(page.locator("article section video")).toHaveCount(1);
    await page.getByText("Read the transcript").first().click();
    await expect(page.locator("details[open] p").first()).toBeVisible();
  });
}

test("every folder with videos goes through the video Worker", () => {
  const config = fs.readFileSync("wrangler.jsonc", "utf8");
  const folders = fs.readdirSync("dist", { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".mp4")).map((f) => path.dirname(f));
  expect(folders.length).toBeGreaterThan(0);
  for (const folder of new Set(folders)) expect(config).toContain(`"/${folder}/*"`);
});

test("the video Worker answers byte ranges, which Safari needs", async () => {
  const env = { ASSETS: { fetch: async (r: Request) => new Response(r.headers.has("range") ? "range leaked" : "0123456789", { headers: { "content-type": "video/mp4" } }) } };
  const get = async (range?: string) => {
    const r = await worker.fetch(new Request("https://juasoh.com/work/videos/a.mp4", { headers: range ? { range } : {} }), env);
    return [r.status, await r.text(), r.headers.get("content-range")];
  };
  expect(await get()).toEqual([200, "0123456789", null]);
  expect(await get("bytes=0-1")).toEqual([206, "01", "bytes 0-1/10"]);
  expect(await get("bytes=4-")).toEqual([206, "456789", "bytes 4-9/10"]);
  expect(await get("bytes=-3")).toEqual([206, "789", "bytes 7-9/10"]);
  expect(await get("bytes=8-99")).toEqual([206, "89", "bytes 8-9/10"]);
  expect(await get("bytes=10-")).toEqual([416, "", "bytes */10"]);
});
