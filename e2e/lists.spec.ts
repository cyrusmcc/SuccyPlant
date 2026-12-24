import { expect, test, type Page } from "@playwright/test";

async function signUp(page: Page, name: string) {
  await page.goto("/sign-up");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("make an account");
  await page.getByLabel("keeper name").fill(name);
  await page.getByLabel("email").fill(`${name}-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`);
  await page.getByLabel("password").fill("a long enough password");
  await page.getByRole("button", { name: "make my account" }).click();
  await expect(page.getByText(`hi ${name}`)).toBeVisible();
}

/** The button changes before the server has answered, so leaving the page has to wait until it has. */
async function favourite(page: Page) {
  await page.getByRole("button", { name: "keep as a favourite" }).click();
  const kept = page.getByRole("button", { name: "one of your favourites" });
  await expect(kept).toHaveAttribute("aria-pressed", "true");
  await expect(kept).toHaveAttribute("aria-busy", "false");
}

test("a keeper favourites pages from two realms, lists them and shares the list", async ({ page, browser }) => {
  // Lists from earlier runs stay in the test database, so this run's list has a name of its own.
  const name = `someday ${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
  await page.goto("/reptiles/python-regius/genes/piebald");
  await expect(page.getByRole("link", { name: "sign in to keep favourites" })).toBeVisible();

  await signUp(page, "pied-keeper");
  await page.goto("/reptiles/python-regius/genes/piebald");
  await favourite(page);
  await page.reload();
  await expect(page.getByRole("button", { name: "one of your favourites" })).toBeVisible();

  await page.goto("/plants/ficus");
  await favourite(page);

  await page.getByRole("banner").getByRole("link", { name: "your lists" }).click();
  await page.getByLabel("new list name").fill(name);
  await page.getByRole("button", { name: "make a list" }).click();
  await expect(page.getByRole("link", { name })).toBeVisible();

  for (const title of ["piebald", "ficus"]) {
    await page.getByRole("listitem", { name: title }).getByRole("button", { name: `add to ${name}` }).click();
    await expect(page.getByRole("listitem", { name: title }).getByRole("button", { name: `in ${name}` })).toBeVisible();
  }
  await page.getByRole("listitem", { name: "piebald" }).getByLabel("note on piebald").fill("the one with the most white");
  await page.getByRole("listitem", { name: "piebald" }).getByRole("button", { name: "save note" }).click();
  await expect(page.getByLabel("note on piebald")).toHaveValue("the one with the most white");

  const listUrl = await page.getByRole("link", { name }).getAttribute("href");
  const stranger = await browser.newPage();
  const missing = await stranger.goto(listUrl ?? "");
  expect(missing?.status()).toBe(404);

  await page.getByRole("button", { name: `share ${name}` }).click();
  await expect(page.getByRole("button", { name: `make ${name} private` })).toBeVisible();

  await stranger.goto(listUrl ?? "");
  await expect(stranger.getByRole("heading", { level: 1 })).toHaveText(name);
  await expect(stranger.getByText("a list by pied-keeper")).toBeVisible();
  await expect(stranger.getByRole("link", { name: "ficus" })).toBeVisible();
  await expect(stranger.getByText("most white")).toHaveCount(0);

  await stranger.goto("/plants/ficus");
  await expect(stranger.getByText(/\d+ keepers? ha(s|ve) this as a favourite/)).toBeVisible();
  await expect(stranger.getByRole("link", { name })).toBeVisible();

  await page.getByRole("button", { name: `make ${name} private` }).click();
  await expect(page.getByRole("button", { name: `share ${name}` })).toBeVisible();
  await stranger.reload();
  await expect(stranger.getByRole("heading", { level: 1 })).toHaveText("ficus");
  await expect(stranger.getByRole("link", { name })).toHaveCount(0);
  await stranger.close();
});
