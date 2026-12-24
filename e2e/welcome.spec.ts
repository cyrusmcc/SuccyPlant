import { expect, test } from "@playwright/test";

test("the home page leads to every realm and straight to a shelf", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("The wiki for whatever you got way too into.");
  await expect(page.getByRole("navigation", { name: "realms" }).getByRole("link")).toHaveText(["shrimp", "fish", "plants", "reptiles"]);
  await page.getByRole("navigation", { name: "places to start" }).getByRole("link", { name: "cacti" }).click();
  await expect(page).toHaveURL("/plants#cacti");
  await expect(page.getByRole("region", { name: "cacti" })).toBeInViewport();
});

test("today's rabbit hole opens the page it starts on", async ({ page }) => {
  await page.goto("/");
  const start = page.getByRole("region", { name: "today’s rabbit hole" }).getByRole("definition").first().getByRole("link");
  const to = await start.getAttribute("href");
  await start.click();
  await expect(page).toHaveURL(to ?? "");
  await expect(page.getByRole("navigation", { name: "breadcrumb" })).toBeVisible();
});

test("the random page button works on the home page and stays inside a realm", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "random page", exact: true }).click();
  await expect(page.getByRole("navigation", { name: "breadcrumb" })).toBeVisible();
  await page.goto("/fish");
  await page.getByRole("link", { name: "random page", exact: true }).click();
  await expect(page).toHaveURL(/\/fish\/.+/);
});

test("the header fits a phone without scrolling sideways", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  for (const path of ["/", "/plants", "/shrimp/caridina-cantonensis/crystal-red", "/search?q=caridina"]) {
    await page.goto(path);
    const spill = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(spill, path).toBeLessThanOrEqual(0);
  }
});

test("an unknown page says so with a 404", async ({ page }) => {
  const response = await page.goto("/no-such-page");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("nothing lives here");
});
