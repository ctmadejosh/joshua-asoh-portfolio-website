import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { explainers, explainerFile, type Cut } from "../src/data/explainers";
import { sceneHash } from "../scripts/explainers/hash.mjs";

const root = process.cwd();
const rendered = JSON.parse(fs.readFileSync(path.join(root, "src/data/explainerFiles.json"), "utf8"));
const cuts = explainers.flatMap((e) => Object.entries(e.cuts).map(([cut, scenes]) => ({ name: explainerFile(e.id, cut as Cut), scenes })));

for (const { name, scenes } of cuts) {
  test(`${name} is rendered from its current script`, () => {
    // Fails when a script or the template changed but the video didn't: run `npm run videos`.
    expect(rendered[name]?.hash).toBe(sceneHash(scenes));
    for (const ext of ["mp4", "jpg", "vtt"]) {
      expect(fs.existsSync(path.join(root, "dist/explainers", `${name}.${ext}`)), `${name}.${ext}`).toBe(true);
    }
  });
}

test("a case study's video switches between the two versions", async ({ page }) => {
  const videoRequests: string[] = [];
  page.on("request", (req) => {
    if (/\.mp4/.test(req.url())) videoRequests.push(req.url());
  });
  await page.goto("/work/this-website");
  const video = page.locator("video");
  await expect(video).toHaveAttribute("poster", /this-website-plain\.jpg/);
  await expect(video.locator("track[kind=captions]")).toHaveAttribute("src", /this-website-plain\.vtt/);

  await expect(page.getByRole("button", { name: /^Play video/ })).toBeVisible();
  await page.getByRole("group", { name: "Video version" }).getByRole("button", { name: "Technical" }).click();
  await expect(page.getByRole("group", { name: "Video version" }).getByRole("button", { name: "Technical" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("video source")).toHaveAttribute("src", /this-website-technical\.mp4/);
  await page.getByText("Read the transcript").click();
  await expect(page.getByText("The contact form posts to API Gateway.")).toBeVisible();

  // Nothing downloads until someone presses play.
  expect(videoRequests).toEqual([]);
});

test("the home page explains the job in plain English", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "What a platform engineer does" })).toBeVisible();
  await expect(page.locator("video")).toHaveAttribute("poster", /home-plain\.jpg/);
  await expect(page.getByRole("group", { name: "Video version" })).toHaveCount(0);
});
