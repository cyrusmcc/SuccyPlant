import { expect, test } from "@playwright/test";

test("each realm's pages carry that realm's accent, not the default one", async ({ page }) => {
  for (const [realm, token] of [["plants", "--color-leaf"], ["fish", "--color-sky"]] as const) {
    await page.goto(`/${realm}/a-to-z`);
    const chip = page.getByRole("navigation", { name: "breadcrumb" }).getByRole("link", { name: realm });
    const [actual, expected] = await chip.evaluate((el, name) => {
      const probe = document.createElement("span");
      probe.style.color = getComputedStyle(document.documentElement).getPropertyValue(name);
      document.body.append(probe);
      const want = getComputedStyle(probe).color;
      probe.remove();
      return [getComputedStyle(el).backgroundColor, want];
    }, token);
    expect(actual, realm).toBe(expected);
  }
});
