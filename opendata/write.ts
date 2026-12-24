// DESIGN.md §13: imported layers fill gaps and never overwrite what keepers or the seed wrote.
import { and, count, eq, max } from "drizzle-orm";
import { realmPageSlugs } from "~/catalogue/paths";
import { hobbyNames, type Photo, photos, taxa, variants } from "~/catalogue/schema";
import type { Db } from "~/db/client.server";
import type { RealmSlug } from "~/realms/schema";
import type { ImportedGenus, ImportedSpecies } from "./gather";
import { FEW, PHOTOS_PER_PAGE } from "./photos";
import type { ImportedVariant } from "./variant-photos";
import { WIKIPEDIA_SOURCE } from "./wikimedia";

export const slugFor = (scientificName: string) => scientificName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];
export type ImportCounts = { created: number; filled: number; unchanged: number; skipped: number };

async function genusId(tx: Tx, realm: RealmSlug, genus: ImportedGenus): Promise<number> {
  const slug = slugFor(genus.name);
  const [existing] = await tx.select().from(taxa).where(and(eq(taxa.realm, realm), eq(taxa.slug, slug)));
  if (existing) {
    if (existing.gbifKey === null) await tx.update(taxa).set({ gbifKey: genus.gbifKey }).where(eq(taxa.id, existing.id));
    return existing.id;
  }
  const [row] = await tx.insert(taxa).values({ realm, rank: "genus", scientificName: genus.name, slug, gbifKey: genus.gbifKey }).returning({ id: taxa.id });
  if (!row) throw new Error(`could not add the genus ${genus.name}`);
  return row.id;
}

/** Adds the names a taxon doesn't have yet, and says how many that was. */
async function addNames(tx: Tx, taxonId: number, names: readonly string[]): Promise<number> {
  const have = new Set((await tx.select({ name: hobbyNames.name }).from(hobbyNames).where(eq(hobbyNames.taxonId, taxonId))).map((n) => n.name));
  const fresh = names.filter((name) => !have.has(name));
  for (const name of fresh) await tx.insert(hobbyNames).values({ name, taxonId });
  return fresh.length;
}

type Owner = { taxonId: number } | { variantId: number };

/** Adds the photos a page doesn't have yet after the ones it has, up to a page's worth. */
async function addPhotos(tx: Tx, owner: Owner, found: readonly Photo[]): Promise<number> {
  const mine = "taxonId" in owner ? eq(photos.taxonId, owner.taxonId) : eq(photos.variantId, owner.variantId);
  const have = new Set((await tx.select({ page: photos.page }).from(photos).where(mine)).map((p) => p.page));
  const fresh = found.filter((p) => !have.has(p.page)).slice(0, Math.max(0, PHOTOS_PER_PAGE - have.size));
  if (fresh.length === 0) return 0;
  const [last] = await tx.select({ position: max(photos.position) }).from(photos).where(mine);
  const start = (last?.position ?? -1) + 1;
  await tx.insert(photos).values(fresh.map((p, i) => ({ ...p, ...owner, position: start + i })));
  return fresh.length;
}

/** Adds a species, or fills only the empty parts of one already there. */
async function writeSpecies(tx: Tx, realm: RealmSlug, parentId: number, s: ImportedSpecies): Promise<keyof ImportCounts> {
  const slug = slugFor(s.name);
  if ((realmPageSlugs as readonly string[]).includes(slug)) return "skipped";
  const [existing] = await tx.select().from(taxa).where(and(eq(taxa.realm, realm), eq(taxa.slug, slug)));
  if (!existing) {
    const [row] = await tx
      .insert(taxa)
      .values({
        realm,
        rank: "species",
        scientificName: s.name,
        slug,
        parentId,
        summary: s.summary ?? "",
        summarySource: s.summary ? WIKIPEDIA_SOURCE : null,
        synonyms: s.synonyms,
        gbifKey: s.gbifKey,
        wikidataId: s.wikidataId,
      })
      .returning({ id: taxa.id });
    if (row) {
      await addNames(tx, row.id, s.names);
      await addPhotos(tx, { taxonId: row.id }, s.photos);
    }
    return "created";
  }
  const fill = {
    ...(existing.parentId === null ? { parentId } : {}),
    ...(existing.summary === "" && s.summary ? { summary: s.summary, summarySource: WIKIPEDIA_SOURCE } : {}),
    ...(existing.synonyms.length === 0 && s.synonyms.length > 0 ? { synonyms: s.synonyms } : {}),
    ...(existing.gbifKey === null ? { gbifKey: s.gbifKey } : {}),
    ...(existing.wikidataId === null ? { wikidataId: s.wikidataId } : {}),
  };
  if (Object.keys(fill).length > 0) await tx.update(taxa).set(fill).where(eq(taxa.id, existing.id));
  const added = (await addNames(tx, existing.id, s.names)) + (await addPhotos(tx, { taxonId: existing.id }, s.photos));
  return Object.keys(fill).length > 0 || added > 0 ? "filled" : "unchanged";
}

export async function writeImport(db: Db, realm: RealmSlug, genera: readonly ImportedGenus[]): Promise<ImportCounts> {
  const counts: ImportCounts = { created: 0, filled: 0, unchanged: 0, skipped: 0 };
  await db.transaction(async (tx) => {
    for (const genus of genera) {
      const parentId = await genusId(tx, realm, genus);
      for (const s of genus.species) counts[await writeSpecies(tx, realm, parentId, s)] += 1;
    }
  });
  return counts;
}

/** Adds photos to lines and morphs already in the catalogue, and says how many that was. */
export async function writeVariantPhotos(db: Db, realm: RealmSlug, gathered: readonly ImportedVariant[]): Promise<number> {
  return db.transaction(async (tx) => {
    let added = 0;
    for (const { species, variant, photos: found } of gathered) {
      const [row] = await tx
        .select({ id: variants.id })
        .from(variants)
        .innerJoin(taxa, eq(taxa.id, variants.taxonId))
        .where(and(eq(taxa.realm, realm), eq(taxa.slug, species), eq(variants.slug, variant)));
      if (row) added += await addPhotos(tx, { variantId: row.id }, found);
      else console.log(`${realm}: no page for ${species}/${variant}, its photos were skipped`);
    }
    return added;
  });
}

/** Every species in the realm with how many photos it has. */
async function photoCounts(db: Db, realm: RealmSlug) {
  return db
    .select({ id: taxa.id, name: taxa.scientificName, gbifKey: taxa.gbifKey, photos: count(photos.id) })
    .from(taxa)
    .leftJoin(photos, eq(photos.taxonId, taxa.id))
    .where(and(eq(taxa.realm, realm), eq(taxa.rank, "species")))
    .groupBy(taxa.id);
}

/** Species an earlier import finished with, so running again only does what is left. */
export async function finishedSpecies(db: Db, realm: RealmSlug): Promise<Set<string>> {
  return new Set((await photoCounts(db, realm)).filter((s) => s.gbifKey !== null && s.photos >= FEW).map((s) => s.name));
}

/** Species that still look bare, for a second look by name alone. */
export async function bareSpecies(db: Db, realm: RealmSlug): Promise<{ id: number; name: string }[]> {
  return (await photoCounts(db, realm)).filter((s) => s.photos < FEW);
}

export async function writePhotos(db: Db, taxonId: number, found: readonly Photo[]): Promise<number> {
  return db.transaction((tx) => addPhotos(tx, { taxonId }, found));
}
