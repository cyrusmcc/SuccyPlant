import { expect, test } from "@playwright/test";

const password = "a long enough password";

test("a keeper makes an account, signs out and signs back in", async ({ page }) => {
  const email = `keeper-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;
  await page.goto("/");
  await page.getByRole("link", { name: "sign in" }).click();
  await page.getByRole("link", { name: "make an account" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("make an account");
  await page.getByLabel("keeper name").fill("mossandmud");
  await page.getByLabel("email").fill(email);
  await page.getByLabel("password").fill(password);
  await page.getByRole("button", { name: "make my account" }).click();
  await expect(page.getByText("hi mossandmud")).toBeVisible();

  await page.getByRole("button", { name: "sign out" }).click();
  await expect(page.getByRole("link", { name: "sign in" })).toBeVisible();

  await page.goto("/sign-up");
  await page.getByLabel("keeper name").fill("someone else");
  await page.getByLabel("email").fill(email);
  await page.getByLabel("password").fill(password);
  await page.getByRole("button", { name: "make my account" }).click();
  await expect(page.getByLabel("email")).toHaveAccessibleDescription("that email already has an account. sign in instead.");

  await page.getByRole("banner").getByRole("link", { name: "sign in" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("sign in");
  await page.getByLabel("email").fill(email);
  await page.getByLabel("password").fill("not the password at all");
  await page.getByRole("button", { name: "sign in" }).click();
  await expect(page.getByRole("alert")).toHaveText("that email and password don't match an account.");

  await page.getByLabel("password").fill(password);
  await page.getByRole("button", { name: "sign in" }).click();
  await expect(page.getByText("hi mossandmud")).toBeVisible();

  await page.goto("/sign-up");
  await expect(page).toHaveURL("/");
});

test("making an account says what is wrong with each field", async ({ page }) => {
  await page.goto("/sign-up");
  await page.getByLabel("keeper name").fill("m");
  await page.getByLabel("email").fill("not an email");
  await page.getByLabel("password").fill("short");
  await page.getByRole("button", { name: "make my account" }).click();
  await expect(page.getByLabel("keeper name")).toHaveAccessibleDescription("a name needs at least 2 characters");
  await expect(page.getByLabel("email")).toHaveAccessibleDescription("that doesn't look like an email address");
  await expect(page.getByLabel("password")).toHaveAccessibleDescription("a password needs at least 10 characters");
  await expect(page.getByLabel("keeper name")).toHaveValue("m");
});
