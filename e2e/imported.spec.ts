import { expect, test } from "@playwright/test";

test("an imported species is a stub that credits its text and every photo", async ({ page }) => {
  await page.goto("/shrimp/caridina");
  const card = page.getByRole("region", { name: "in this genus" }).getByRole("listitem").filter({ hasText: "amano shrimp" });
  await expect(card.locator("img")).toHaveAttribute("src", "https://upload.wikimedia.org/amano-800px.jpg");
  await card.getByRole("link", { name: "amano shrimp" }).click();

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("amano shrimp");
  await expect(page.getByRole("complementary", { name: "at a glance" }).getByText("caridina japonica")).toBeVisible();
  await expect(page.getByText("text from wikipedia, cc by-sa 4.0")).toBeVisible();
  await expect(page.getByText("no care written for this one yet.")).toBeVisible();
  await expect(page.getByRole("img", { name: "amano shrimp" })).toHaveCount(4);
  await expect(page.getByRole("img", { name: "amano shrimp" }).first()).toBeAttached();
  await expect(page.getByText("photo: A. Keeper & friend, cc by-sa 3.0")).toBeVisible();
  await expect(page.getByRole("link", { name: "via wikimedia commons" }).first()).toHaveAttribute(
    "href",
    "https://commons.wikimedia.org/wiki/File:Amano_shrimp.jpg",
  );
  const more = page.getByRole("region", { name: "more photos" });
  await expect(more.getByText("photo: river walker, cc by 4.0")).toBeVisible();
  await expect(more.getByRole("link", { name: "via inaturalist" }).first()).toHaveAttribute("href", "https://www.inaturalist.org/photos/1");
});
