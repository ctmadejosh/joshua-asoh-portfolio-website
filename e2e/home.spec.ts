import { expect, test } from "@playwright/test";

test("the video is on the first screen and plays from its button", async ({ page }) => {
  await page.goto("/");
  const play = page.getByRole("button", { name: /^Play video/ });
  await expect(play).toBeInViewport();
  await play.click();
  await expect(play).toHaveCount(0);
  await expect(page.locator("video")).toHaveAttribute("controls", "");
});

test("the page opens in plain English and switches to technical", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("I build the tools and shortcuts they work with")).toBeVisible();
  await expect(page.getByText("whoami --verbose")).toHaveCount(0);
  await page.getByRole("group", { name: "Page wording" }).getByRole("button", { name: "Technical" }).click();
  await expect(page.getByText("whoami --verbose")).toBeVisible();
  await expect(page.getByText("pull requests merged", { exact: true })).toBeVisible();
});

// The role text used to be pulled up over the portrait.
for (const width of [320, 390, 768, 1024, 1440, 2560]) {
  test(`nothing covers the portrait at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const portrait = page.getByRole("img", { name: /^Portrait of Joshua/ });
    for (const wording of ["Plain English", "Technical"]) {
      await page.getByRole("group", { name: "Page wording" }).getByRole("button", { name: wording }).click();
      await portrait.scrollIntoViewIfNeeded();
      const photo = (await portrait.boundingBox())!;
      const facts = (await page.getByRole("heading", { name: "A little about me" }).locator("..").boundingBox())!;
      const apart =
        facts.y >= photo.y + photo.height || facts.x >= photo.x + photo.width || facts.y + facts.height <= photo.y;
      expect(apart, `${wording}: photo ${JSON.stringify(photo)}, text ${JSON.stringify(facts)}`).toBe(true);
    }
  });
}
