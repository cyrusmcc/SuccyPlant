import { expect, type Page, test } from "./test";

const password = "a long enough password";

async function signUp(page: Page): Promise<string> {
  const email = `release-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;
  await page.goto("/sign-up");
  await page.getByLabel("keeper name").fill("mossandmud");
  await page.getByLabel("email").fill(email);
  await page.getByLabel("password").fill(password);
  await page.getByRole("button", { name: "make my account" }).click();
  await expect(page.getByRole("button", { name: "sign out" })).toBeVisible();
  return email;
}

async function signIn(page: Page, email: string, word: string) {
  await page.goto("/sign-in");
  await page.getByLabel("email").fill(email);
  await page.getByLabel("password").fill(word);
  await page.getByRole("button", { name: "sign in" }).click();
}

test("every page foots with about, privacy and a way to report a mistake", async ({ page }) => {
  await page.goto("/shrimp");
  const foot = page.getByRole("contentinfo");
  await expect(foot.getByRole("link", { name: "something wrong on a page?" })).toBeVisible();
  await foot.getByRole("link", { name: "about and credits" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("about nichepedia");
  await foot.getByRole("link", { name: "privacy" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("privacy");
});

test("search engines get a sitemap whose pages open, each with its own address and description", async ({ page, request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toMatch(/Sitemap: http:\/\/localhost:5275\/sitemap\.xml/);
  const xml = await (await request.get("/sitemap.xml")).text();
  const address = "http://localhost:5275/shrimp/caridina-cantonensis";
  expect(xml).toContain(`<loc>${address}</loc>`);

  const response = await page.goto(address);
  expect(response?.headers()["x-content-type-options"]).toBe("nosniff");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", address);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /\w{3}/);
});

test("a keeper changes their password, takes their data and deletes the account", async ({ page }) => {
  const email = await signUp(page);
  await page.getByRole("link", { name: "mossandmud" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("your account");

  const file = await page.request.get("/account/export");
  expect(await file.json()).toMatchObject({ name: "mossandmud", email, favourites: [], lists: [] });

  await page.getByLabel("password now").fill("not the password at all");
  await page.getByLabel("new password").fill("another long password");
  await page.getByRole("button", { name: "change it" }).click();
  await expect(page.getByLabel("password now")).toHaveAccessibleDescription("that isn't the password you use now.");
  await page.getByLabel("password now").fill(password);
  await page.getByLabel("new password").fill("another long password");
  await page.getByRole("button", { name: "change it" }).click();
  await expect(page.getByRole("status")).toContainText("saved");

  await page.getByRole("textbox", { name: "your password", exact: true }).fill(password);
  await page.getByRole("button", { name: "delete everything" }).click();
  await expect(page.getByRole("textbox", { name: "your password", exact: true })).toHaveAccessibleDescription("that isn't your password. nothing was deleted.");
  await page.getByRole("textbox", { name: "your password", exact: true }).fill("another long password");
  await page.getByRole("button", { name: "delete everything" }).click();
  await expect(page.getByRole("link", { name: "sign in" })).toBeVisible();

  await signIn(page, email, "another long password");
  await expect(page.getByRole("alert")).toHaveText("that email and password don't match an account.");
});

test("guessing passwords is cut off after a few tries", async ({ page }) => {
  for (let i = 0; i < 3; i++) {
    await signIn(page, "nobody@example.com", `guess number ${i}`);
    await expect(page.getByRole("alert")).toHaveText("that email and password don't match an account.");
  }
  await signIn(page, "nobody@example.com", "one more guess");
  await expect(page.getByRole("alert")).toHaveText("that's a lot of tries. wait a minute, then try again.");
});

test("password resets aren't offered while the site can't send mail", async ({ page }) => {
  await page.goto("/sign-in");
  await expect(page.getByText("forgot your password?")).toHaveCount(0);
  expect((await page.goto("/forgot-password"))?.status()).toBe(404);
});
