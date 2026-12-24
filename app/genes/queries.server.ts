// DESIGN.md §5.5 and §5.6: genes, the variants built from them, and what they are paired with.
import { and, asc, eq, inArray } from "drizzle-orm";
import { variantCovers } from "~/catalogue/photos.server";
import { hobbyNames, taxa, variants } from "~/catalogue/schema";
import type { Db } from "~/db/client.server";
import type { RealmSlug } from "~/realms/schema";
import { geneLabel, isCopies } from "./recipe";
import { genes, variantGenes } from "./schema";

export type RecipePart = { slug: string; name: string; label: string };

/** Each variant's genes as keepers name them ("banana", "het clown"). */
async function recipes(db: Db, variantIds: number[]): Promise<Map<number, RecipePart[]>> {
  const byVariant = new Map<number, RecipePart[]>();
  if (variantIds.length === 0) return byVariant;
  const rows = await db
    .select({ variantId: variantGenes.variantId, copies: variantGenes.copies, slug: genes.slug, name: genes.name, inheritance: genes.inheritance })
    .from(variantGenes)
    .innerJoin(genes, eq(genes.id, variantGenes.geneId))
    .where(inArray(variantGenes.variantId, variantIds))
    .orderBy(asc(genes.name));
  for (const r of rows) {
    if (!isCopies(r.copies)) continue;
    byVariant.set(r.variantId, [...(byVariant.get(r.variantId) ?? []), { slug: r.slug, name: r.name, label: geneLabel(r.name, r.inheritance, r.copies) }]);
  }
  return byVariant;
}

export async function variantRecipe(db: Db, variantId: number): Promise<RecipePart[]> {
  return (await recipes(db, [variantId])).get(variantId) ?? [];
}

export async function speciesGenes(db: Db, taxonId: number) {
  return db.select().from(genes).where(eq(genes.taxonId, taxonId)).orderBy(asc(genes.name));
}

export async function genePage(db: Db, realm: RealmSlug, speciesSlug: string, slug: string) {
  const [row] = await db
    .select({ gene: genes, taxon: taxa })
    .from(genes)
    .innerJoin(taxa, eq(taxa.id, genes.taxonId))
    .where(and(eq(taxa.realm, realm), eq(taxa.slug, speciesSlug), eq(genes.slug, slug)));
  if (!row) return undefined;
  const [name] = await db.select({ name: hobbyNames.name }).from(hobbyNames).where(eq(hobbyNames.taxonId, row.taxon.id)).orderBy(asc(hobbyNames.id)).limit(1);
  const carriers = await db
    .select({ id: variants.id, slug: variants.slug, name: variants.name })
    .from(variantGenes)
    .innerJoin(variants, eq(variants.id, variantGenes.variantId))
    .where(eq(variantGenes.geneId, row.gene.id))
    .orderBy(asc(variants.name));
  const byVariant = await recipes(db, carriers.map((c) => c.id));
  const covers = await variantCovers(db, carriers.map((c) => c.id));
  const built = carriers.map((c) => ({ ...c, recipe: byVariant.get(c.id) ?? [], cover: covers.get(c.id) }));

  const paired = new Map<string, { slug: string; name: string; count: number }>();
  for (const recipe of byVariant.values()) {
    for (const part of recipe) {
      if (part.slug === row.gene.slug) continue;
      const seen = paired.get(part.slug) ?? { slug: part.slug, name: part.name, count: 0 };
      paired.set(part.slug, { ...seen, count: seen.count + 1 });
    }
  }
  return {
    gene: row.gene,
    taxon: row.taxon,
    speciesName: name?.name ?? row.taxon.scientificName,
    built,
    pairedWith: [...paired.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
  };
}

/** Every gene in the realm, grouped by the species it belongs to. */
export async function realmGenes(db: Db, realm: RealmSlug) {
  const rows = await db
    .select({ slug: genes.slug, name: genes.name, inheritance: genes.inheritance, taxonId: taxa.id, taxonSlug: taxa.slug, scientificName: taxa.scientificName })
    .from(genes)
    .innerJoin(taxa, eq(taxa.id, genes.taxonId))
    .where(eq(taxa.realm, realm))
    .orderBy(asc(taxa.scientificName), asc(genes.name));
  const names = await db
    .select({ taxonId: hobbyNames.taxonId, name: hobbyNames.name })
    .from(hobbyNames)
    .innerJoin(genes, eq(genes.taxonId, hobbyNames.taxonId))
    .orderBy(asc(hobbyNames.id));
  const bySpecies = new Map<string, { taxonSlug: string; scientificName: string; name: string; genes: typeof rows }>();
  for (const r of rows) {
    const name = names.find((n) => n.taxonId === r.taxonId)?.name ?? r.scientificName;
    const entry = bySpecies.get(r.taxonSlug) ?? { taxonSlug: r.taxonSlug, scientificName: r.scientificName, name, genes: [] };
    entry.genes.push(r);
    bySpecies.set(r.taxonSlug, entry);
  }
  return [...bySpecies.values()];
}
