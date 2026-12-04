import { expect, test } from "@playwright/test";
import { projects } from "../src/data/projects";

test("project cards show their status and links", async ({ page }) => {
  await page.goto("/projects");

  for (const project of projects) {
    const card = page.locator("article").filter({ has: page.getByRole("heading", { name: project.title, exact: true }) });
    await expect(card).toHaveCount(1);

    if (project.status) {
      await expect(card.getByText(project.status, { exact: true })).toBeVisible();
    }
    for (const link of project.links ?? []) {
      const anchor = card.locator(`a[href="${link.url}"]`);
      await expect(anchor).toHaveAttribute("target", "_blank");
      await expect(anchor).toHaveAttribute("rel", /noopener/);
    }
  }
});
