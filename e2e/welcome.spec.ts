import { expect, test } from "@playwright/test";

test("the welcome page leads to every realm", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("keep track of what you keep.");
  const realms = page.getByRole("region", { name: "realms" }).getByRole("link");
  await expect(realms).toHaveText([/succyshrimp/, /succyfish/, /succyplant/, /succyreptile/]);
  await expect(realms.first()).toHaveAttribute("href", "/shrimp");
});

test("an unknown page says so with a 404", async ({ page }) => {
  const response = await page.goto("/no-such-page");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("nothing lives here");
});
