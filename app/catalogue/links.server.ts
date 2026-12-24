// DESIGN.md §11: body links and "what links here", both derived from the catalogue.
import { asc, eq, sql } from "drizzle-orm";
import type { Db } from "~/db/client.server";
import type { RealmSlug } from "~/realms/schema";
import { linkify, type Segment, type Term } from "./linkify";
import { genes, variantGenes } from "~/genes/schema";
import { genePath, groupPath, taxonPath, variantPath } from "./paths";
import { careGroups, hobbyNames, pageLinks, tankmates, taxa, variantParents, variants } from "./schema";

type Catalogue = Awaited<ReturnType<typeof loadAll>>;

async function loadAll(db: Db) {
  const [groups, taxonRows, variantRows, names, mates, parents, geneRows, carriers] = await Promise.all([
    db.select().from(careGroups),
    db.select().from(taxa).orderBy(asc(taxa.id)),
    db.select().from(variants).orderBy(asc(variants.id)),
    db.select().from(hobbyNames).orderBy(asc(hobbyNames.id)),
    db.select().from(tankmates),
    db.select().from(variantParents),
    db.select().from(genes).orderBy(asc(genes.id)),
    db.select().from(variantGenes),
  ]);
  return { groups, taxa: taxonRows, variants: variantRows, names, mates, parents, genes: geneRows, carriers };
}

type TermSource = {
  groups: { slug: string; name: string; realms: RealmSlug[] }[];
  taxa: { id: number; realm: RealmSlug; slug: string; scientificName: string }[];
  variants: { id: number; taxonId: number; slug: string; name: string }[];
  names: { name: string; taxonId: number | null; variantId: number | null }[];
};

function termsFrom(c: TermSource, realm: RealmSlug): Term[] {
  const taxonById = new Map(c.taxa.map((t) => [t.id, t]));
  const variantById = new Map(c.variants.map((v) => [v.id, v]));
  const terms: Term[] = [];
  for (const g of c.groups) if (g.realms.includes(realm)) terms.push({ phrase: g.name, to: groupPath(realm, g.slug) });
  for (const t of c.taxa) if (t.realm === realm) terms.push({ phrase: t.scientificName, to: taxonPath(realm, t.slug) });
  for (const v of c.variants) {
    const t = taxonById.get(v.taxonId);
    if (t?.realm === realm) terms.push({ phrase: v.name, to: variantPath(realm, t.slug, v.slug) });
  }
  for (const n of c.names) {
    const t = n.taxonId === null ? undefined : taxonById.get(n.taxonId);
    if (t?.realm === realm) terms.push({ phrase: n.name, to: taxonPath(realm, t.slug) });
    const v = n.variantId === null ? undefined : variantById.get(n.variantId);
    const vt = v === undefined ? undefined : taxonById.get(v.taxonId);
    if (v && vt?.realm === realm) terms.push({ phrase: n.name, to: variantPath(realm, vt.slug, v.slug) });
  }
  return terms;
}

/** Names and paths only, so linking a page's text stays cheap however big the catalogue grows. */
async function termsFor(db: Db, realm: RealmSlug): Promise<Term[]> {
  const [groups, taxonRows, variantRows, names] = await Promise.all([
    db.select({ slug: careGroups.slug, name: careGroups.name, realms: careGroups.realms }).from(careGroups),
    db.select({ id: taxa.id, realm: taxa.realm, slug: taxa.slug, scientificName: taxa.scientificName }).from(taxa).where(eq(taxa.realm, realm)),
    db
      .select({ id: variants.id, taxonId: variants.taxonId, slug: variants.slug, name: variants.name })
      .from(variants)
      .innerJoin(taxa, eq(taxa.id, variants.taxonId))
      .where(eq(taxa.realm, realm)),
    db.select({ name: hobbyNames.name, taxonId: hobbyNames.taxonId, variantId: hobbyNames.variantId }).from(hobbyNames),
  ]);
  return termsFrom({ groups, taxa: taxonRows, variants: variantRows, names }, realm);
}

/** Text with every name in the realm linked to its page. */
export async function linkedText(db: Db, realm: RealmSlug, text: string, self: string): Promise<Segment[]> {
  return linkify(text, await termsFor(db, realm), self);
}

type Link = { fromPath: string; fromTitle: string; toPath: string; relation: string };

function linksFrom(c: Catalogue): Link[] {
  const links: Link[] = [];
  const taxonById = new Map(c.taxa.map((t) => [t.id, t]));
  const groupById = new Map(c.groups.map((g) => [g.id, g]));
  const variantById = new Map(c.variants.map((v) => [v.id, v]));
  const firstNames = new Map<number, string>();
  for (const n of c.names) if (n.taxonId !== null && !firstNames.has(n.taxonId)) firstNames.set(n.taxonId, n.name);
  const add = (fromPath: string, fromTitle: string, toPath: string, relation: string) => {
    if (fromPath !== toPath) links.push({ fromPath, fromTitle, toPath, relation });
  };
  const termsByRealm = new Map<RealmSlug, Term[]>();
  const mentions = (realm: RealmSlug, from: string, title: string, text: string) => {
    let terms = termsByRealm.get(realm);
    if (!terms) {
      terms = termsFrom(c, realm);
      termsByRealm.set(realm, terms);
    }
    for (const s of linkify(text, terms, from)) if (s.to) add(from, title, s.to, "mentions");
  };

  for (const g of c.groups) {
    for (const realm of g.realms) {
      const from = groupPath(realm, g.slug);
      mentions(realm, from, g.name, g.summary);
      for (const t of c.taxa) if (t.careGroupId === g.id && t.realm === realm) add(from, g.name, taxonPath(realm, t.slug), "covers");
    }
  }
  for (const t of c.taxa) {
    const from = taxonPath(t.realm, t.slug);
    const title = firstNames.get(t.id) ?? t.scientificName;
    mentions(t.realm, from, title, t.summary);
    const parent = t.parentId === null ? undefined : taxonById.get(t.parentId);
    if (parent) {
      add(from, title, taxonPath(parent.realm, parent.slug), "genus");
      add(taxonPath(parent.realm, parent.slug), parent.scientificName, from, "in this genus");
    }
    const group = t.careGroupId === null ? undefined : groupById.get(t.careGroupId);
    if (group) add(from, title, groupPath(t.realm, group.slug), "care guide");
    for (const v of c.variants) if (v.taxonId === t.id) add(from, title, variantPath(t.realm, t.slug, v.slug), v.kind);
    for (const m of c.mates) {
      const companion = m.subjectId === t.id ? taxonById.get(m.companionId) : undefined;
      if (companion) add(from, title, taxonPath(companion.realm, companion.slug), "tankmate");
    }
  }
  for (const v of c.variants) {
    const t = taxonById.get(v.taxonId);
    if (!t) continue;
    const from = variantPath(t.realm, t.slug, v.slug);
    mentions(t.realm, from, v.name, v.identification);
    add(from, v.name, taxonPath(t.realm, t.slug), "species");
    for (const p of c.parents) {
      const other = p.variantId === v.id ? variantById.get(p.parentId) : p.parentId === v.id ? variantById.get(p.variantId) : undefined;
      if (other) add(from, v.name, variantPath(t.realm, t.slug, other.slug), "family tree");
    }
  }
  for (const g of c.genes) {
    const t = taxonById.get(g.taxonId);
    if (!t) continue;
    const from = genePath(t.realm, t.slug, g.slug);
    const species = taxonPath(t.realm, t.slug);
    add(from, g.name, species, "species");
    add(species, firstNames.get(t.id) ?? t.scientificName, from, "gene");
    for (const carrier of c.carriers) {
      const v = carrier.geneId === g.id ? variantById.get(carrier.variantId) : undefined;
      if (!v) continue;
      const variant = variantPath(t.realm, t.slug, v.slug);
      add(from, g.name, variant, "built on it");
      add(variant, v.name, from, "made of");
    }
  }
  return links;
}

/** Replaces every stored link with what the catalogue says now. Run after any catalogue change. */
export async function rebuildLinks(db: Db): Promise<number> {
  const links = linksFrom(await loadAll(db));
  const unique = [...new Map(links.map((l) => [`${l.fromPath}|${l.toPath}|${l.relation}`, l])).values()];
  await db.transaction(async (tx) => {
    await tx.delete(pageLinks);
    for (let i = 0; i < unique.length; i += 500) await tx.insert(pageLinks).values(unique.slice(i, i + 500));
  });
  return unique.length;
}

export async function linksTo(db: Db, path: string) {
  return db
    .select({ fromPath: pageLinks.fromPath, fromTitle: pageLinks.fromTitle, relation: pageLinks.relation })
    .from(pageLinks)
    .where(eq(pageLinks.toPath, path))
    .orderBy(asc(pageLinks.fromTitle));
}

export async function countLinksTo(db: Db, path: string): Promise<number> {
  const [row] = await db
    .select({ n: sql<number>`count(distinct ${pageLinks.fromPath})::int` })
    .from(pageLinks)
    .where(eq(pageLinks.toPath, path));
  return row?.n ?? 0;
}
