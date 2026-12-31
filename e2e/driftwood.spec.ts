import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

/** The Driftwood models in architecture/ and the pages drawn from them (docs/driftwood.md). */
const read = (...parts: string[]) => fs.readFileSync(path.join(process.cwd(), ...parts), "utf8");

test("the site's Driftwood model matches the Terraform code and wrangler.jsonc", () => {
  const model = read("architecture", "this-website.yaml");
  const ids = [...model.matchAll(/^ {2}- id: (\S+)$/gm)].map((m) => m[1]);
  const infra = path.join("infra", "contact");
  const terraform = fs
    .readdirSync(infra)
    .filter((file) => file.endsWith(".tf"))
    .map((file) => read(infra, file))
    .join("\n");
  const resources = [...terraform.matchAll(/^resource "(\w+)" "(\w+)"/gm)].map((m) => `${m[1]}.${m[2]}`);

  expect(resources).toEqual(expect.arrayContaining(ids.filter((id) => id.startsWith("aws_"))));
  // The parts a reader would call architecture all have to be drawn.
  const drawn = resources.filter((r) => /^aws_(lambda_function|dynamodb_table|apigatewayv2_api|cognito_user_pool|sns_topic|sqs_queue|s3_bucket)\./.test(r));
  expect(ids).toEqual(expect.arrayContaining(drawn));

  const worker = read("wrangler.jsonc").match(/"name": "([^"]+)"/)![1];
  expect(ids).toEqual(expect.arrayContaining([`worker/${worker}`, `assets/${worker}`]));
});

for (const slug of ["this-website", "social-planner", "muta-igbo"]) {
  test(`${slug}: the case study links to a Driftwood page that works`, async ({ page }) => {
    await page.goto(`/work/${slug}#architecture`);
    const link = page.locator("#architecture").getByRole("link", { name: /Explore the interactive map/ });
    const picture = link.getByRole("img");
    await expect(picture).toHaveCount(1); // only the one for this theme
    await picture.scrollIntoViewIfNeeded();
    await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);

    await link.click();
    await expect(page).toHaveURL(new RegExp(`/architecture/${slug}/$`));
    await page.getByText("Trace a request").first().click();
    await expect(page.getByRole("button", { name: "Next" }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: "Back to the case study" })).toHaveAttribute("href", `/work/${slug}#architecture`);
  });
}
