import { expect, test } from "@playwright/test";

/** The quote form on /web-design, with the AWS API replaced by a test double. */

const API = "https://aws.juasoh.com/contact";
const CORS = { "access-control-allow-origin": "*" };

test("a quote request is sent to the contact API with the answers in the message", async ({ page }) => {
  let sent: Record<string, string> | null = null;
  await page.route(API, async (route) => {
    sent = route.request().postDataJSON();
    await route.fulfill({ status: 200, headers: CORS, contentType: "application/json", body: '{"ok":true,"id":"x"}' });
  });

  await page.goto("/web-design");
  await page.getByRole("textbox", { name: "Your name" }).fill("Ada Lovelace");
  await page.getByRole("textbox", { name: "Email" }).fill("ada@example.com");
  await page.getByRole("textbox", { name: "Business name" }).fill("Ada's Bakery");
  await page.getByRole("combobox", { name: "Package" }).selectOption("Business");
  await page.getByRole("textbox", { name: "What should the site do?" }).fill("Show our menu and take catering orders.");
  await page.getByRole("button", { name: "Request a quote" }).click();

  await expect(page.getByText("Thanks, I've got it.")).toBeVisible();
  expect(sent).toMatchObject({ user_name: "Ada Lovelace", user_email: "ada@example.com", subject: "Website quote: Ada's Bakery", company: "" });
  expect(sent!.message).toContain("Package: Business");
  expect(sent!.message).toContain("Show our menu and take catering orders.");
});
