import { expect, test } from "@playwright/test";

test("the trail remembers the pages a reader came through, and only for this visit", async ({ page, context }) => {
  await page.goto("/shrimp/caridina-cantonensis");
  await expect(page.getByRole("navigation", { name: "your trail" })).toHaveCount(0);

  await page.getByRole("region", { name: "lines" }).getByRole("link", { name: "crystal red" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "crystal red" })).toBeVisible();
  const trail = page.getByRole("navigation", { name: "your trail" });
  await expect(trail.getByRole("link", { name: "bee shrimp" })).toBeVisible();
  await expect(trail.getByText("crystal red", { exact: true })).toHaveAttribute("aria-current", "page");

  await trail.getByRole("link", { name: "bee shrimp" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("bee shrimp");
  await expect(trail.getByRole("listitem")).toHaveCount(2);

  const fresh = await context.newPage();
  await fresh.goto("/shrimp/caridina-cantonensis");
  await expect(fresh.getByRole("navigation", { name: "your trail" })).toHaveCount(0);
});

test("the home page shows the trail as a path", async ({ page }) => {
  await page.goto("/");
  const box = page.getByRole("region", { name: "how deep are you?" });
  await expect(box).toContainText("You just got here.");
  await page.goto("/shrimp/caridina-cantonensis");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("bee shrimp");
  await page.getByRole("banner").getByRole("link", { name: "nichepedia" }).click();
  await expect(box.getByRole("link", { name: "bee shrimp" })).toBeVisible();
});

test("keep going offers a page the reader hasn't been to yet", async ({ page }) => {
  await page.goto("/shrimp/caridina-cantonensis/crystal-red");
  const offer = page.getByText("keep going:").getByRole("link");
  const first = await offer.textContent();
  await offer.click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(first ?? "");
  await page.goBack();
  await expect(page.getByText("keep going:").getByRole("link")).not.toHaveText(first ?? "");
});

test("a random page stays in the realm, and the ring leads on to the next realm", async ({ page }) => {
  await page.goto("/plants/random");
  await expect(page).toHaveURL(/\/plants\/.+/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  await page.getByRole("navigation", { name: "realm ring" }).getByRole("link", { name: "reptiles" }).click();
  await expect(page).toHaveURL(/\/reptiles$/);
});
