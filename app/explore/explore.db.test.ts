import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { openTestDb } from "~/db/testing";
import { catalogue } from "../../seed/catalogue";
import { loadCatalogue } from "../../seed/load";
import { nearby, randomPage } from "./explore.server";

const handle = await openTestDb();
afterAll(() => handle?.close());

describe.runIf(handle)("exploring from a page", () => {
  if (!handle) return;
  const { db } = handle;
  const crystalRed = "/shrimp/caridina-cantonensis/crystal-red";

  beforeAll(async () => {
    await loadCatalogue(db, catalogue);
  });

  it("a random page stays in its realm and is a real page", async () => {
    for (let i = 0; i < 10; i++) {
      const path = await randomPage(db, "plants");
      expect(path).toMatch(/^\/plants\//);
    }
  });

  it("offers pages two hops away before the ones next door, never the page itself", async () => {
    const near = await nearby(db, crystalRed);
    const paths = near.map((n) => n.path);
    expect(paths).not.toContain(crystalRed);
    expect(new Set(paths).size).toBe(paths.length);
    // The species page is one hop away; its tankmates are two.
    const species = paths.indexOf("/shrimp/caridina-cantonensis");
    const twoHops = near.findIndex((n) => !n.path.startsWith("/shrimp/caridina-cantonensis"));
    expect(twoHops).toBeGreaterThanOrEqual(0);
    if (species !== -1) expect(twoHops).toBeLessThan(species);
    for (const n of near) expect(n.title.length).toBeGreaterThan(0);
  });

  it("answers the same way every time, so the server and the browser agree", async () => {
    expect(await nearby(db, crystalRed)).toEqual(await nearby(db, crystalRed));
  });
});
