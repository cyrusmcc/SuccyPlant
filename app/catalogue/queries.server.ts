import { and, asc, eq, inArray, isNotNull, or, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import type { Db } from "~/db/client.server";
import type { RealmSlug } from "~/realms/schema";
import { groupLayer, taxonLayer, variantLayer } from "./layers";
import { groupCovers, photosOf, taxonCovers, variantCovers } from "./photos.server";
import { careGroups, grades, hobbyNames, tankmates, taxa, variantParents, variants } from "./schema";

async function namesFor(db: Db, column: "taxonId" | "variantId", ids: number[]): Promise<Map<number, string[]>> {
  const byId = new Map<number, string[]>();
  if (ids.length === 0) return byId;
  const rows = await db
    .select({ name: hobbyNames.name, taxonId: hobbyNames.taxonId, variantId: hobbyNames.variantId })
    .from(hobbyNames)
    .where(inArray(hobbyNames[column], ids))
    .orderBy(asc(hobbyNames.id));
  for (const row of rows) {
    const id = row[column];
    if (id === null) continue;
    byId.set(id, [...(byId.get(id) ?? []), row.name]);
  }
  return byId;
}

/** What a list of taxa shows. A realm lists hundreds, and the page carries every column it is given. */
const listed = { id: taxa.id, slug: taxa.slug, scientificName: taxa.scientificName };

export async function realmOverview(db: Db, realm: RealmSlug) {
  const groups = await db
    .select()
    .from(careGroups)
    .where(sql`${realm} = any(${careGroups.realms})`)
    .orderBy(asc(careGroups.name));
  const species = await db
    .select(listed)
    .from(taxa)
    .where(and(eq(taxa.realm, realm), or(eq(taxa.rank, "species"), isNotNull(taxa.careGroupId))))
    .orderBy(asc(taxa.scientificName));
  const names = await namesFor(db, "taxonId", species.map((s) => s.id));
  const covers = await groupCovers(db, realm, groups.map((g) => g.id));
  const [mates] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(tankmates)
    .innerJoin(taxa, or(eq(taxa.id, tankmates.subjectId), eq(taxa.id, tankmates.companionId)))
    .where(eq(taxa.realm, realm));
  return {
    groups: groups.map((g) => ({ ...g, cover: covers.get(g.id) })),
    species: species.map((s) => ({ ...s, names: names.get(s.id) ?? [] })),
    hasTankmates: (mates?.n ?? 0) > 0,
  };
}

export async function careGroupPage(db: Db, realm: RealmSlug, slug: string) {
  const [group] = await db
    .select()
    .from(careGroups)
    .where(and(eq(careGroups.slug, slug), sql`${realm} = any(${careGroups.realms})`));
  if (!group) return undefined;
  const members = await db
    .select()
    .from(taxa)
    .where(and(eq(taxa.careGroupId, group.id), eq(taxa.realm, realm)))
    .orderBy(asc(taxa.scientificName));
  const names = await namesFor(db, "taxonId", members.map((m) => m.id));
  const lines = members.length
    ? await db.select().from(variants).where(inArray(variants.taxonId, members.map((m) => m.id))).orderBy(asc(variants.name))
    : [];
  return {
    group,
    cover: (await groupCovers(db, realm, [group.id])).get(group.id),
    layers: [groupLayer(group)],
    members: members.map((m) => ({
      ...m,
      names: names.get(m.id) ?? [],
      variants: lines.filter((l) => l.taxonId === m.id),
    })),
  };
}

export async function taxonPage(db: Db, realm: RealmSlug, slug: string) {
  const [taxon] = await db.select().from(taxa).where(and(eq(taxa.realm, realm), eq(taxa.slug, slug)));
  if (!taxon) return undefined;
  const [group] = taxon.careGroupId === null ? [] : await db.select().from(careGroups).where(eq(careGroups.id, taxon.careGroupId));
  const [parent] = taxon.parentId === null ? [] : await db.select().from(taxa).where(eq(taxa.id, taxon.parentId));
  const variantRows = await db.select().from(variants).where(eq(variants.taxonId, taxon.id)).orderBy(asc(variants.name));
  const childRows = await db.select(listed).from(taxa).where(eq(taxa.parentId, taxon.id)).orderBy(asc(taxa.scientificName));
  const names = await namesFor(db, "taxonId", [taxon.id, ...childRows.map((c) => c.id)]);
  const covers = await taxonCovers(db, childRows.map((c) => c.id));
  const lineCovers = await variantCovers(db, variantRows.map((v) => v.id));
  const own = await photosOf(db, "taxonId", taxon.id);
  const borrowed = own.length > 0 ? undefined : (await taxonCovers(db, [taxon.id])).get(taxon.id);
  return {
    taxon,
    photos: borrowed ? [borrowed] : own,
    children: childRows.map((c) => ({ ...c, names: names.get(c.id) ?? [], cover: covers.get(c.id) })),
    group,
    parent,
    names: names.get(taxon.id) ?? [],
    variants: variantRows.map((v) => ({ ...v, cover: lineCovers.get(v.id) })),
    layers: [...(group ? [groupLayer(group)] : []), taxonLayer(taxon)],
  };
}

export async function variantPage(db: Db, realm: RealmSlug, speciesSlug: string, slug: string) {
  const parentPage = await taxonPage(db, realm, speciesSlug);
  if (!parentPage) return undefined;
  const variant = parentPage.variants.find((v) => v.slug === slug);
  if (!variant) return undefined;
  const child = alias(variants, "child");
  const parents = await db
    .select({ name: variants.name, slug: variants.slug })
    .from(variantParents)
    .innerJoin(variants, eq(variants.id, variantParents.parentId))
    .where(eq(variantParents.variantId, variant.id));
  const children = await db
    .select({ name: child.name, slug: child.slug })
    .from(variantParents)
    .innerJoin(child, eq(child.id, variantParents.variantId))
    .where(eq(variantParents.parentId, variant.id));
  const gradeRows = await db.select().from(grades).where(eq(grades.variantId, variant.id)).orderBy(asc(grades.position));
  const names = await namesFor(db, "variantId", [variant.id]);
  return {
    ...parentPage,
    variant,
    photos: await photosOf(db, "variantId", variant.id),
    variantNames: names.get(variant.id) ?? [],
    parents,
    children,
    grades: gradeRows,
    layers: [...parentPage.layers, variantLayer(variant)],
  };
}

/** Every verdict that involves the realm, seen from the realm's side. */
export async function tankmateGuide(db: Db, realm: RealmSlug) {
  const subject = alias(taxa, "subject");
  const companion = alias(taxa, "companion");
  const rows = await db
    .select({
      verdict: tankmates.verdict,
      note: tankmates.note,
      source: tankmates.source,
      subject: { name: subject.scientificName, slug: subject.slug, realm: subject.realm },
      companion: { name: companion.scientificName, slug: companion.slug, realm: companion.realm },
      companionId: companion.id,
    })
    .from(tankmates)
    .innerJoin(subject, eq(subject.id, tankmates.subjectId))
    .innerJoin(companion, eq(companion.id, tankmates.companionId))
    .where(or(eq(subject.realm, realm), eq(companion.realm, realm)))
    .orderBy(asc(companion.scientificName), asc(subject.scientificName));
  const names = await namesFor(db, "taxonId", [...new Set(rows.map((r) => r.companionId))]);
  return rows.map(({ companionId, ...r }) => ({ ...r, companionNames: names.get(companionId) ?? [] }));
}
