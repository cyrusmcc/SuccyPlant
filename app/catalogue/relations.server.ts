// DESIGN.md §11: the see-also shelf, built from relations already in the catalogue.
import { and, asc, eq, inArray, ne } from "drizzle-orm";
import type { Db } from "~/db/client.server";
import type { RealmSlug } from "~/realms/schema";
import { groupPath, taxonPath, variantPath } from "./paths";
import { careGroups, hobbyNames, taxa, variants } from "./schema";
import type { Shelf, ShelfItem } from "./shelf";


const SHELF_SIZE = 10;

async function displayNames(db: Db, taxonIds: number[]): Promise<Map<number, string>> {
  if (taxonIds.length === 0) return new Map();
  const rows = await db
    .select({ taxonId: hobbyNames.taxonId, name: hobbyNames.name })
    .from(hobbyNames)
    .where(inArray(hobbyNames.taxonId, taxonIds))
    .orderBy(asc(hobbyNames.id));
  const names = new Map<number, string>();
  for (const r of rows) if (r.taxonId !== null && !names.has(r.taxonId)) names.set(r.taxonId, r.name);
  return names;
}

type TaxonRow = typeof taxa.$inferSelect;

async function taxonItems(db: Db, rows: TaxonRow[]): Promise<ShelfItem[]> {
  const names = await displayNames(db, rows.map((r) => r.id));
  return rows.map((r) => {
    const name = names.get(r.id);
    return { name: name ?? r.scientificName, sub: name ? r.scientificName : r.rank, to: taxonPath(r.realm, r.slug) };
  });
}

const nonEmpty = (shelves: Shelf[]) => shelves.filter((s) => s.items.length > 0);

export async function speciesShelves(db: Db, taxon: TaxonRow): Promise<Shelf[]> {
  const siblings =
    taxon.parentId === null
      ? []
      : await db
          .select()
          .from(taxa)
          .where(and(eq(taxa.parentId, taxon.parentId), ne(taxa.id, taxon.id)))
          .orderBy(asc(taxa.scientificName))
          .limit(SHELF_SIZE);
  const sameCare =
    taxon.careGroupId === null
      ? []
      : await db
          .select()
          .from(taxa)
          .where(and(eq(taxa.careGroupId, taxon.careGroupId), eq(taxa.realm, taxon.realm), ne(taxa.id, taxon.id)))
          .orderBy(asc(taxa.scientificName))
          .limit(SHELF_SIZE * 2);
  const siblingIds = new Set(siblings.map((s) => s.id));
  return nonEmpty([
    { title: "in the same genus", items: await taxonItems(db, siblings) },
    {
      title: "same care",
      items: await taxonItems(db, sameCare.filter((t) => !siblingIds.has(t.id)).slice(0, SHELF_SIZE)),
    },
  ]);
}

export async function variantShelves(db: Db, taxon: TaxonRow, variant: typeof variants.$inferSelect): Promise<Shelf[]> {
  const others = await db
    .select()
    .from(variants)
    .where(and(eq(variants.taxonId, taxon.id), ne(variants.id, variant.id)))
    .orderBy(asc(variants.name))
    .limit(SHELF_SIZE);
  return nonEmpty([
    {
      title: `other ${variant.kind}s`,
      items: others.map((v) => ({ name: v.name, sub: v.kind, to: variantPath(taxon.realm, taxon.slug, v.slug) })),
    },
    ...(await speciesShelves(db, taxon)),
  ]);
}

export async function careGroupShelves(db: Db, realm: RealmSlug, groupId: number): Promise<Shelf[]> {
  const others = (await db.select().from(careGroups).orderBy(asc(careGroups.name))).filter(
    (g) => g.id !== groupId && g.realms.includes(realm),
  );
  return nonEmpty([
    { title: "other care guides", items: others.map((g) => ({ name: g.name, sub: "care guide", to: groupPath(realm, g.slug) })) },
  ]);
}
