import { expect, test } from "@playwright/test";

test("a reader climbs from a combination to its genes and down to other morphs", async ({ page }) => {
  await page.goto("/reptiles/python-regius/banana-pied");
  await expect(page.getByText("made of")).toBeVisible();
  await page.getByRole("link", { name: "piebald", exact: true }).first().click();

  await expect(page.getByRole("heading", { level: 1, name: "piebald" })).toBeVisible();
  await expect(page.getByText("needs a copy from both parents to show")).toBeVisible();
  const built = page.getByRole("region", { name: "built on piebald" });
  await expect(built.getByRole("link", { name: "banana pied" })).toBeVisible();

  await page.getByRole("region", { name: "often paired with" }).getByRole("link", { name: "banana" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "banana" })).toBeVisible();
  await expect(page.getByText("super banana: paler still")).toBeVisible();
});

test("every gene in a realm is one page away from the species", async ({ page }) => {
  await page.goto("/reptiles/eublepharis-macularius");
  await page.getByRole("region", { name: "genes" }).getByRole("link", { name: "mack snow" }).click();
  await expect(page.getByRole("region", { name: "built on mack snow" }).getByText("super mack snow")).toBeVisible();

  await page.getByRole("navigation", { name: "breadcrumb" }).getByRole("link", { name: "genes" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("every gene in reptiles");
  await expect(page.getByRole("link", { name: "tangerine" })).toBeVisible();
});
