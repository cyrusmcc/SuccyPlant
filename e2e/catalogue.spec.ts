import { expect, test } from "@playwright/test";

test("a keeper walks from a realm to a line and sees its care is shared", async ({ page }) => {
  await page.goto("/shrimp");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("succyshrimp");
  await page.getByRole("link", { name: "soft water caridina" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("soft water caridina");
  await page.getByRole("link", { name: "crystal red" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("crystal red");
  await expect(page.getByText("same as soft water caridina, no differences.")).toBeVisible();
  await expect(page.getByRole("img", { name: /^ph: 5.8 to 6.8/ })).toBeVisible();
  await expect(page.getByRole("region", { name: "grades" }).getByRole("listitem")).toHaveCount(7);
  await page.getByRole("region", { name: "family tree" }).getByRole("link", { name: "crystal black" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("crystal black");
});

test("a reader browses cacti from the plants page to a species", async ({ page }) => {
  await page.goto("/plants");
  await page.getByRole("navigation", { name: "shelves" }).getByRole("link", { name: "cacti" }).click();
  const cacti = page.getByRole("region", { name: "cacti" });
  await expect(cacti).toContainText("bunny ears cactus");
  await expect(cacti).not.toContainText("snake plant");
  await cacti.getByRole("link", { name: "opuntia" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("opuntia");
  await page.getByRole("region", { name: "in this genus" }).getByRole("link", { name: "bunny ears cactus" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("bunny ears cactus");
});

test("a species with its own care says how it differs", async ({ page }) => {
  await page.goto("/shrimp/caridina-mariae");
  await expect(page.getByText("mostly the same as soft water caridina, with one difference below.")).toBeVisible();
  await expect(page.getByText("differs from 5.8 to 6.8")).toBeVisible();
});

test("the tankmate guide sorts fish by what they do to shrimp", async ({ page }) => {
  await page.goto("/shrimp");
  await page.getByRole("link", { name: "which fish are safe with shrimp?" }).click();
  const withBees = page.getByRole("region", { name: "with caridina cantonensis" });
  await expect(withBees.getByRole("region", { name: "safe", exact: true })).toContainText("oto");
  await expect(withBees.getByRole("region", { name: "eats them" })).toContainText("angelfish");
});

test("a carried-over plant credits where its text came from", async ({ page }) => {
  await page.goto("/plants/monstera-deliciosa");
  await expect(page.getByText("text from wikipedia, cc by-sa 4.0")).toBeVisible();
  await expect(page.getByText("toxic to pets")).toBeVisible();
});

test("a realm or page that does not exist is a 404", async ({ page }) => {
  for (const path of ["/insects", "/shrimp/no-such-shrimp", "/plants/tankmates"]) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(404);
  }
});
