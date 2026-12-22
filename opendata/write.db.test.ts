import { and, eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { hobbyNames, taxa } from "~/catalogue/schema";
import { openTestDb } from "~/db/testing";
import { catalogue } from "../seed/catalogue";
import { loadCatalogue } from "../seed/load";
import { sampleFetch } from "./fixtures/caridina";
import { gatherGenus } from "./gather";
import { writeImport } from "./write";

const handle = await openTestDb();
afterAll(() => handle?.close());

describe.runIf(handle)("writing an import into the catalogue", () => {
  if (!handle) return;
  const { db } = handle;

  const species = async (slug: string) => {
    const [row] = await db.select().from(taxa).where(and(eq(taxa.realm, "shrimp"), eq(taxa.slug, slug)));
    return row;
  };
  const namesOf = async (id: number) => (await db.select().from(hobbyNames).where(eq(hobbyNames.taxonId, id))).map((n) => n.name).sort();

  beforeAll(async () => {
    await loadCatalogue(db, catalogue);
    const genus = await gatherGenus(sampleFetch, "caridina", { kingdom: "Animalia", class: "Malacostraca" }, 300);
    if (!genus) throw new Error("expected the sample genus");
    expect(await writeImport(db, "shrimp", [genus])).toEqual({ created: 1, filled: 1, unchanged: 0, skipped: 0 });
  });

  it("adds a new species under its genus as a stub with its intro, names and credited photo", async () => {
    const amano = await species("caridina-multidentata");
    const genus = await species("caridina");
    expect(amano).toMatchObject({
      rank: "species",
      parentId: genus?.id,
      summary: "Caridina multidentata, the Amano shrimp, eats algae.",
      summarySource: "wikipedia, cc by-sa 4.0",
      synonyms: ["caridina japonica"],
      care: {},
      careGroupId: null,
      photo: { credit: "A. Keeper & friend", licence: "cc by-sa 3.0" },
    });
    expect(await namesOf(amano?.id ?? 0)).toEqual(["amano shrimp", "japanese swamp shrimp"]);
  });

  it("only fills the gaps in a species the seed already wrote", async () => {
    const seeded = catalogue.taxa.find((t) => t.slug === "caridina-cantonensis");
    const bee = await species("caridina-cantonensis");
    expect(bee?.summary).toBe(seeded?.summary);
    expect(bee?.summarySource).toBe(seeded?.summarySource ?? null);
    expect(bee?.synonyms).toEqual(["neocaridina cantonensis"]);
    expect(bee?.gbifKey).toBe(101);
    expect(bee?.care).toEqual(seeded?.care ?? {});
  });

  it("running again changes nothing and repeats no names", async () => {
    const genus = await gatherGenus(sampleFetch, "caridina", { kingdom: "Animalia", class: "Malacostraca" }, 300);
    if (!genus) throw new Error("expected the sample genus");
    expect(await writeImport(db, "shrimp", [genus])).toEqual({ created: 0, filled: 0, unchanged: 2, skipped: 0 });
    const amano = await species("caridina-multidentata");
    expect(await namesOf(amano?.id ?? 0)).toEqual(["amano shrimp", "japanese swamp shrimp"]);
  });
});
