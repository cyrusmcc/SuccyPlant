import { test as base } from "@playwright/test";

export { expect, type Page } from "@playwright/test";

const octet = () => Math.floor(Math.random() * 254) + 1;

/** Each test arrives from an address of its own, as the proxy would report it, so tests don't use up each other's sign-in tries. */
export const test = base.extend({
  page: async ({ page }, provide) => {
    await page.context().setExtraHTTPHeaders({ "x-forwarded-for": `10.${octet()}.${octet()}.${octet()}` });
    await provide(page);
  },
});
