import { expect, test } from "@playwright/test";

test("each realm's links carry that realm's accent, not the default one", async ({ page }) => {
  for (const [realm, token] of [["plants", "--color-leaf"], ["fish", "--color-sky"]] as const) {
    await page.goto(`/${realm}`);
    const link = page.getByRole("main").getByRole("link").first();
    const [actual, expected] = await link.evaluate((el, name) => {
      const probe = document.createElement("span");
      probe.style.color = getComputedStyle(document.documentElement).getPropertyValue(name);
      document.body.append(probe);
      const want = getComputedStyle(probe).color;
      probe.remove();
      return [getComputedStyle(el).textDecorationColor, want];
    }, token);
    expect(actual, realm).toBe(expected);
  }
});
