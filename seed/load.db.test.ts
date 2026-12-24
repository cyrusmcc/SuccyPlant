import { eq, sql } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { hobbyNames, tankmates, taxa, variantParents, variants } from "~/catalogue/schema";
import { openTestDb } from "~/db/testing";
import { catalogue } from "./catalogue";
import { loadCatalogue } from "./load";
import { linksTo } from "~/catalogue/links.server";

const handle = await openTestDb();

const violates = (constraint: string) => ({ cause: { constraint } });

async function first<T>(rows: Promise<T[]>): Promise<T> {
  const [row] = await rows;
  if (row === undefined) throw new Error("expected a row");
  return row;
}

describe.runIf(handle)("loading the seed catalogue into postgres", () => {
  if (!handle) return;
  const { db } = handle;

  beforeAll(async () => {
    await loadCatalogue(db, catalogue);
  });

  it("stores every taxon, and loading twice replaces rather than duplicates", async () => {
    await loadCatalogue(db, catalogue);
    const [row] = await db.select({ n: sql<number>`count(*)::int` }).from(taxa);
    expect(row?.n).toBe(catalogue.taxa.length);
  });

  it("links a line to the line it was bred from", async () => {
    const rows = await db
      .select({ child: variants.name })
      .from(variantParents)
      .innerJoin(variants, eq(variants.id, variantParents.variantId));
    expect(rows.map((r) => r.child)).toContain("crystal red");
  });

  it("refuses a hobby name that points at nothing", async () => {
    await expect(db.insert(hobbyNames).values({ name: "orphan" })).rejects.toMatchObject(violates("hobby_name_points_at_one"));
  });

  it("refuses a hobby name that points at both a species and a variant", async () => {
    const species = await first(db.select({ id: taxa.id }).from(taxa).limit(1));
    const variant = await first(db.select({ id: variants.id }).from(variants).limit(1));
    await expect(
      db.insert(hobbyNames).values({ name: "both", taxonId: species.id, variantId: variant.id }),
    ).rejects.toMatchObject(violates("hobby_name_points_at_one"));
  });

  it("refuses pairing a species with itself as a tankmate", async () => {
    const species = await first(db.select({ id: taxa.id }).from(taxa).limit(1));
    await expect(
      db.insert(tankmates).values({ subjectId: species.id, companionId: species.id, verdict: "safe" }),
    ).rejects.toMatchObject(violates("tankmate_not_self"));
  });
});

describe.runIf(handle)("links between catalogue pages", () => {
  if (!handle) return;
  const { db } = handle;

  beforeAll(async () => {
    await loadCatalogue(db, catalogue);
  });

  it("knows every page that points at a line, through its family tree and its species", async () => {
    const from = (await linksTo(db, "/shrimp/caridina-cantonensis/crystal-red")).map((l) => `${l.fromPath} ${l.relation}`);
    expect(from).toContain("/shrimp/caridina-cantonensis/crystal-black family tree");
    expect(from).toContain("/shrimp/caridina-cantonensis line");
  });

  it("records names mentioned in a page's text", async () => {
    const from = (await linksTo(db, "/plants/monstera-adansonii")).map((l) => `${l.fromPath} ${l.relation}`);
    expect(from).toContain("/plants/monstera-deliciosa mentions");
  });

  it("links a genus and its species both ways, and a care guide to what it covers", async () => {
    expect((await linksTo(db, "/shrimp/caridina")).map((l) => l.fromPath)).toContain("/shrimp/caridina-mariae");
    expect((await linksTo(db, "/shrimp/caridina-mariae")).map((l) => `${l.fromPath} ${l.relation}`)).toEqual(
      expect.arrayContaining(["/shrimp/caridina in this genus", "/shrimp/care/soft-water-caridina covers"]),
    );
  });
});

afterAll(async () => {
  await handle?.close();
});
