import { expect, test } from "@playwright/test";

test("a reader searches for a hobby name and opens the page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("searchbox", { name: "search" }).fill("bunny ears");
  await page.getByRole("searchbox", { name: "search" }).press("Enter");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText('pages for "bunny ears"');
  await page.getByRole("region", { name: "plants" }).getByRole("link", { name: "bunny ears cactus" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("bunny ears cactus");
});

test("a search with nothing to show says so", async ({ page }) => {
  await page.goto("/search?q=zzzz");
  await expect(page.getByText("nothing here goes by that name yet.")).toBeVisible();
});
