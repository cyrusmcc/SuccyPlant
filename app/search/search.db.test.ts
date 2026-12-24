import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { openTestDb } from "~/db/testing";
import { catalogue } from "../../seed/catalogue";
import { loadCatalogue } from "../../seed/load";
import { search } from "./search.server";

const handle = await openTestDb();
afterAll(() => handle?.close());

describe.runIf(handle)("search", () => {
  if (!handle) return;
  const { db } = handle;
  const paths = async (q: string) => (await search(db, q)).flatMap((r) => r.hits.map((h) => h.path));

  beforeAll(async () => {
    await loadCatalogue(db, catalogue);
  });

  it("puts the page with exactly that name first, whatever its case", async () => {
    expect((await paths("Crystal Red"))[0]).toBe("/shrimp/caridina-cantonensis/crystal-red");
    expect((await paths("opuntia"))[0]).toBe("/plants/opuntia");
  });

  it("finds a page by its scientific name and says so", async () => {
    const [plants] = await search(db, "opuntia microdasys");
    expect(plants?.hits[0]).toMatchObject({ title: "bunny ears cactus", sub: "opuntia microdasys" });
  });

  it("tells two pages with the same name apart", async () => {
    const [plants] = await search(db, "easter cactus");
    const subs = plants?.hits.map((h) => h.sub) ?? [];
    expect(subs.length).toBeGreaterThan(1);
    expect(new Set(subs).size).toBe(subs.length);
  });

  it("finds genes and care guides", async () => {
    expect(await paths("piebald")).toContain("/reptiles/python-regius/genes/piebald");
    expect(await paths("soft water")).toContain("/shrimp/care/soft-water-caridina");
  });

  it("lists each page once", async () => {
    const all = await paths("a");
    expect(new Set(all).size).toBe(all.length);
  });

  it("offers the shelf when that is what was asked for", async () => {
    const [first] = await search(db, "cacti");
    expect(first?.shelves).toEqual([{ name: "cacti", to: "/plants#cacti" }]);
  });

  it("reads % and _ as themselves, not as wildcards", async () => {
    expect(await search(db, "%")).toEqual([]);
    expect(await search(db, "_")).toEqual([]);
  });
});
