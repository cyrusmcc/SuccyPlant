import { inArray } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { pageLinks } from "~/catalogue/schema";
import { openTestDb } from "~/db/testing";
import { catalogue } from "../../seed/catalogue";
import { loadCatalogue } from "../../seed/load";
import { homePage } from "./home.server";
import { rabbitHoles } from "./rabbit-holes";

const handle = await openTestDb();
afterAll(() => handle?.close());

describe.runIf(handle)("the home page", () => {
  if (!handle) return;
  const { db } = handle;

  beforeAll(async () => {
    await loadCatalogue(db, catalogue);
  });

  it("only sends readers to pages that exist", async () => {
    const paths = [...new Set(rabbitHoles.flatMap((h) => [h.start.to, ...h.next.map((n) => n.to)]))];
    const found = await db.selectDistinct({ path: pageLinks.fromPath }).from(pageLinks).where(inArray(pageLinks.fromPath, paths));
    expect(found.map((f) => f.path).toSorted()).toEqual(paths.toSorted());
  });

  it("counts pages once each and lists genera from the biggest down", async () => {
    const { pages, biggest } = await homePage(db, rabbitHoles[0]);
    const all = await db.selectDistinct({ path: pageLinks.fromPath }).from(pageLinks);
    expect(pages).toBe(all.length);
    const sizes = biggest.map((g) => g.size);
    expect(sizes).toEqual(sizes.toSorted((a, b) => b - a));
    expect(biggest.length).toBeGreaterThan(0);
  });
});
