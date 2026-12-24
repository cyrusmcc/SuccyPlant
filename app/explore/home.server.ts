// DESIGN.md §2.5: what the home page counts and shows, across every realm.
import { and, countDistinct, count, desc, eq } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { taxonPath } from "~/catalogue/paths";
import { taxonCovers, variantCovers } from "~/catalogue/photos.server";
import { pageLinks, type Photo, taxa, variants } from "~/catalogue/schema";
import type { Db } from "~/db/client.server";
import type { RabbitHole } from "./rabbit-holes";

const BIGGEST = 6;

async function pageCount(db: Db): Promise<number> {
  const [row] = await db.select({ n: countDistinct(pageLinks.fromPath) }).from(pageLinks);
  return row?.n ?? 0;
}

async function biggestGenera(db: Db) {
  const species = alias(taxa, "species");
  const rows = await db
    .select({ realm: taxa.realm, slug: taxa.slug, name: taxa.scientificName, size: count(species.id) })
    .from(taxa)
    .innerJoin(species, eq(species.parentId, taxa.id))
    .groupBy(taxa.id)
    .orderBy(desc(count(species.id)), taxa.scientificName)
    .limit(BIGGEST);
  return rows.map((r) => ({ name: r.name, size: r.size, to: taxonPath(r.realm, r.slug) }));
}

/** A photo of the page a rabbit hole starts on: the variant's own if it starts on one, else the species'. */
async function startPhoto(db: Db, hole: RabbitHole): Promise<Photo | undefined> {
  const [, , species = "", variant = ""] = hole.start.to.split("/");
  const [taxon] = await db.select({ id: taxa.id }).from(taxa).where(and(eq(taxa.realm, hole.realm), eq(taxa.slug, species)));
  if (!taxon) return undefined;
  const [own] = await db.select({ id: variants.id }).from(variants).where(and(eq(variants.taxonId, taxon.id), eq(variants.slug, variant)));
  const ofVariant = own ? (await variantCovers(db, [own.id])).get(own.id) : undefined;
  return ofVariant ?? (await taxonCovers(db, [taxon.id])).get(taxon.id);
}

export async function homePage(db: Db, hole: RabbitHole) {
  const [pages, biggest, photo] = await Promise.all([pageCount(db), biggestGenera(db), startPhoto(db, hole)]);
  return { pages, biggest, photo };
}
