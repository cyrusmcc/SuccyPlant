import { and, eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { groupCovers, photosOf, taxonCovers } from "~/catalogue/photos.server";
import { variantPage } from "~/catalogue/queries.server";
import { careGroups, hobbyNames, type Photo, taxa } from "~/catalogue/schema";
import { openTestDb } from "~/db/testing";
import { catalogue } from "../seed/catalogue";
import { loadCatalogue } from "../seed/load";
import { sampleFetch } from "./fixtures/caridina";
import { gatherGenus } from "./gather";
import { photoFinder } from "./photos";
import { variantFiles } from "./variant-photos";
import { bareSpecies, finishedSpecies, writeImport, writePhotos, writeVariantPhotos } from "./write";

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
    const genus = await gatherGenus(sampleFetch, "caridina", { kingdom: "Animalia", class: "Malacostraca" }, { limit: 300, find: photoFinder(sampleFetch) });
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
    });
    const photos = await photosOf(db, "taxonId", amano?.id ?? 0);
    expect(photos.map((p) => p.credit)).toEqual(["A. Keeper & friend", "B. Keeper", "river walker", "stream finder"]);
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
    const genus = await gatherGenus(sampleFetch, "caridina", { kingdom: "Animalia", class: "Malacostraca" }, { limit: 300, find: photoFinder(sampleFetch) });
    if (!genus) throw new Error("expected the sample genus");
    expect(await writeImport(db, "shrimp", [genus])).toEqual({ created: 0, filled: 0, unchanged: 2, skipped: 0 });
    const amano = await species("caridina-multidentata");
    expect(await namesOf(amano?.id ?? 0)).toEqual(["amano shrimp", "japanese swamp shrimp"]);
    expect(await photosOf(db, "taxonId", amano?.id ?? 0)).toHaveLength(4);
  });

  it("tells finished species from ones that still look bare", async () => {
    expect([...(await finishedSpecies(db, "shrimp"))].sort()).toEqual(["caridina cantonensis", "caridina multidentata"]);
    const bare = await bareSpecies(db, "shrimp");
    expect(bare.map((s) => s.name).sort()).toEqual(["caridina mariae", "neocaridina davidi"]);
    const tiger = bare.find((s) => s.name === "caridina mariae");
    const shot: Photo = { url: "u", page: "tiger", credit: "jo", licence: "cc0", source: "flickr" };
    expect(await writePhotos(db, tiger?.id ?? 0, [shot])).toBe(1);
    expect(await writePhotos(db, tiger?.id ?? 0, [shot])).toBe(0);
  });

  it("adds new photos after the ones a page has, and stops at a page's worth", async () => {
    const shot = (n: number): Photo => ({ url: `u${n}`, page: `p${n}`, credit: "jo", licence: "cc0", source: "wikimedia commons" });
    const line = (photos: Photo[]) => [{ species: "caridina-cantonensis", variant: "crystal-red", photos }];
    expect(await writeVariantPhotos(db, "shrimp", line([shot(1), shot(2)]))).toBe(2);
    expect(await writeVariantPhotos(db, "shrimp", line(Array.from({ length: 12 }, (_, i) => shot(i))))).toBe(6);
    const page = await variantPage(db, "shrimp", "caridina-cantonensis", "crystal-red");
    expect(page?.photos.map((p) => p.page)).toEqual(["p1", "p2", "p0", "p3", "p4", "p5", "p6", "p7"]);
  });

  it("names a line only where the catalogue has a page for it", () => {
    for (const [realm, lines] of Object.entries(variantFiles)) {
      for (const l of lines) {
        const taxon = catalogue.taxa.find((t) => t.realm === realm && t.slug === l.species);
        expect(taxon?.variants?.map((v) => v.slug)).toContain(l.variant);
      }
    }
  });

  it("covers a card with the page's first photo, and a genus or care guide with one it holds", async () => {
    const amano = await species("caridina-multidentata");
    const genus = await species("caridina");
    if (!amano || !genus) throw new Error("expected the sample species");
    const [group] = await db.select().from(careGroups).where(eq(careGroups.slug, "soft-water-caridina"));
    if (!group) throw new Error("expected the care guide");
    const covers = await taxonCovers(db, [amano.id, genus.id]);
    expect(covers.get(amano.id)?.credit).toBe("A. Keeper & friend");
    const bee = await species("caridina-cantonensis");
    const [borrowed] = await photosOf(db, "taxonId", bee?.id ?? 0);
    expect(covers.get(genus.id)).toEqual(borrowed);
    expect((await groupCovers(db, "shrimp", [group.id])).get(group.id)).toEqual(borrowed);
    expect((await groupCovers(db, "fish", [group.id])).size).toBe(0);
  });
});
