import { eq, sql } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { hobbyNames, tankmates, taxa, variantParents, variants } from "~/catalogue/schema";
import { openTestDb } from "~/db/testing";
import { catalogue } from "./catalogue";
import { loadCatalogue } from "./load";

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
  afterAll(async () => {
    await handle.close();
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
