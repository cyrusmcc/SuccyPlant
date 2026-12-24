import { expect, test } from "@playwright/test";

test("a reader follows names in the text and the see-also shelf from page to page", async ({ page }) => {
  await page.goto("/plants/monstera-deliciosa");
  await page.getByRole("link", { name: "Monstera adansonii" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("swiss cheese plant");

  const sameGenus = page.getByRole("region", { name: "in the same genus" });
  await expect(sameGenus).toContainText("split-leaf philodendron");
  await page.getByRole("link", { name: "monstera", exact: true }).first().click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("monstera");
  await expect(page.getByRole("region", { name: "in this genus" })).toContainText("swiss cheese plant");
});

test("a line page offers its sibling lines and what links to it", async ({ page }) => {
  await page.goto("/shrimp/caridina-cantonensis/crystal-red");
  await expect(page.getByRole("region", { name: "other lines" })).toContainText("crystal black");
  await page.getByRole("link", { name: /^what links here/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("what links here");
  await expect(page.getByRole("link", { name: "crystal black" })).toBeVisible();
  await expect(page.getByRole("link", { name: "bee shrimp" })).toBeVisible();
});

test("a to z lists everything in the realm by letter", async ({ page }) => {
  await page.goto("/reptiles");
  await page.getByRole("link", { name: "everything, a to z" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("everything in reptiles, a to z");
  await expect(page.getByRole("region", { name: "p" })).toContainText("piebald");
  await page.goto("/what-links-here?to=/reptiles/nothing-here");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("nothing lives here");
});
