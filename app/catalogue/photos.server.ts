// DESIGN.md §11 and §13: photos for a page, and the cover that stands for it on cards elsewhere.
import { and, asc, eq, inArray } from "drizzle-orm";
import type { Db } from "~/db/client.server";
import type { RealmSlug } from "~/realms/schema";
import { type Photo, photos, taxa } from "./schema";

const fields = { url: photos.url, page: photos.page, credit: photos.credit, licence: photos.licence, source: photos.source };

export async function photosOf(db: Db, column: "taxonId" | "variantId", id: number): Promise<Photo[]> {
  return db.select(fields).from(photos).where(eq(photos[column], id)).orderBy(asc(photos.position));
}

async function firstPhotos(db: Db, column: "taxonId" | "variantId", ids: readonly number[]): Promise<Map<number, Photo>> {
  if (ids.length === 0) return new Map();
  const rows = await db
    .selectDistinctOn([photos[column]], { id: photos[column], ...fields })
    .from(photos)
    .where(inArray(photos[column], [...ids]))
    .orderBy(photos[column], asc(photos.position));
  return new Map(rows.flatMap(({ id, ...photo }) => (id === null ? [] : [[id, photo] as const])));
}

export const variantCovers = (db: Db, ids: readonly number[]) => firstPhotos(db, "variantId", ids);

/** Each taxon's first photo; a genus has none of its own, so it borrows one from a species in it. */
export async function taxonCovers(db: Db, ids: readonly number[]): Promise<Map<number, Photo>> {
  const covers = await firstPhotos(db, "taxonId", ids);
  const bare = ids.filter((id) => !covers.has(id));
  if (bare.length === 0) return covers;
  const borrowed = await db
    .selectDistinctOn([taxa.parentId], { id: taxa.parentId, ...fields })
    .from(taxa)
    .innerJoin(photos, eq(photos.taxonId, taxa.id))
    .where(inArray(taxa.parentId, bare))
    .orderBy(taxa.parentId, asc(photos.position), asc(taxa.scientificName));
  for (const { id, ...photo } of borrowed) if (id !== null) covers.set(id, photo);
  return covers;
}

/** A care guide shows one of the realm's own species it covers. */
export async function groupCovers(db: Db, realm: RealmSlug, ids: readonly number[]): Promise<Map<number, Photo>> {
  if (ids.length === 0) return new Map();
  const members = await db
    .select({ id: taxa.id, groupId: taxa.careGroupId })
    .from(taxa)
    .where(and(eq(taxa.realm, realm), inArray(taxa.careGroupId, [...ids])))
    .orderBy(asc(taxa.scientificName));
  const covers = await taxonCovers(db, members.map((m) => m.id));
  const byGroup = new Map<number, Photo>();
  for (const m of members) {
    const cover = covers.get(m.id);
    if (m.groupId !== null && cover && !byGroup.has(m.groupId)) byGroup.set(m.groupId, cover);
  }
  return byGroup;
}
