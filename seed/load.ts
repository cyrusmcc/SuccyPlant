import { sql } from "drizzle-orm";
import { careGroups, grades, hobbyNames, photos, tankmates, taxa, variantParents, variants } from "~/catalogue/schema";
import { rebuildLinks } from "~/catalogue/links.server";
import { genes, variantGenes } from "~/genes/schema";
import type { Db } from "~/db/client.server";
import type { SeedCatalogue } from "./types";
import { checkCatalogue } from "./validate";

/** Replaces the whole catalogue with the seed. Only for development, tests and a first deploy. */
export async function loadCatalogue(db: Db, catalogue: SeedCatalogue): Promise<void> {
  const issues = checkCatalogue(catalogue);
  if (issues.length > 0) throw new Error(`the seed catalogue has issues:\n${issues.join("\n")}`);

  await db.transaction(async (tx) => {
    await tx.execute(
      sql`truncate ${photos}, ${variantGenes}, ${genes}, ${tankmates}, ${hobbyNames}, ${grades}, ${variantParents}, ${variants}, ${taxa}, ${careGroups} restart identity`,
    );

    const groupIds = new Map<string, number>();
    for (const g of catalogue.careGroups) {
      const [row] = await tx
        .insert(careGroups)
        .values({ slug: g.slug, name: g.name, summary: g.summary, realms: g.realms, care: g.care, careSources: g.careSources ?? {} })
        .returning({ id: careGroups.id });
      if (row) groupIds.set(g.slug, row.id);
    }

    const taxonIds = new Map<string, number>();
    const ordered = [...catalogue.taxa].sort((a, b) => (a.rank === b.rank ? 0 : a.rank === "genus" ? -1 : 1));
    for (const t of ordered) {
      const [row] = await tx
        .insert(taxa)
        .values({
          realm: t.realm,
          rank: t.rank,
          scientificName: t.scientificName,
          slug: t.slug,
          parentId: t.parent === undefined ? null : (taxonIds.get(`${t.realm}/${t.parent}`) ?? null),
          careGroupId: t.careGroup === undefined ? null : (groupIds.get(t.careGroup) ?? null),
          summary: t.summary ?? "",
          summarySource: t.summarySource ?? null,
          care: t.care ?? {},
          careSources: t.careSources ?? {},
        })
        .returning({ id: taxa.id });
      if (!row) continue;
      taxonIds.set(`${t.realm}/${t.slug}`, row.id);
      for (const name of t.names ?? []) await tx.insert(hobbyNames).values({ name, taxonId: row.id });

      const geneIds = new Map<string, number>();
      for (const g of t.genes ?? []) {
        const [grow] = await tx
          .insert(genes)
          .values({
            taxonId: row.id,
            slug: g.slug,
            name: g.name,
            inheritance: g.inheritance,
            look: g.look,
            superForm: g.superForm ?? null,
            health: g.health ?? null,
            healthSource: g.healthSource ?? null,
          })
          .returning({ id: genes.id });
        if (grow) geneIds.set(g.slug, grow.id);
      }

      const variantIds = new Map<string, number>();
      for (const v of t.variants ?? []) {
        const [vrow] = await tx
          .insert(variants)
          .values({ taxonId: row.id, kind: v.kind, name: v.name, slug: v.slug, identification: v.identification ?? "", care: v.care ?? {} })
          .returning({ id: variants.id });
        if (!vrow) continue;
        variantIds.set(v.slug, vrow.id);
        for (const name of v.names ?? []) await tx.insert(hobbyNames).values({ name, variantId: vrow.id });
        const geneRows = (v.genes ?? []).flatMap(({ gene, copies }) => {
          const geneId = geneIds.get(gene);
          return geneId === undefined ? [] : [{ variantId: vrow.id, geneId, copies }];
        });
        if (geneRows.length > 0) await tx.insert(variantGenes).values(geneRows);
        const gradeRows = (v.grades ?? []).map((g, position) => ({ variantId: vrow.id, position, ...g }));
        if (gradeRows.length > 0) await tx.insert(grades).values(gradeRows);
      }
      for (const v of t.variants ?? []) {
        for (const parent of v.parents ?? []) {
          const variantId = variantIds.get(v.slug);
          const parentId = variantIds.get(parent);
          if (variantId !== undefined && parentId !== undefined) await tx.insert(variantParents).values({ variantId, parentId });
        }
      }
    }

    for (const m of catalogue.tankmates) {
      const subjectId = taxonIds.get(m.subject);
      const companionId = taxonIds.get(m.companion);
      if (subjectId === undefined || companionId === undefined) continue;
      await tx.insert(tankmates).values({ subjectId, companionId, verdict: m.verdict, note: m.note });
    }
  });
  await rebuildLinks(db);
}
