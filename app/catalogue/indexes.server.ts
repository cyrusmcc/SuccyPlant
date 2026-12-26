// DESIGN.md §11: plain lists of everything in a realm, the way old sites had them.
import { eq, sql } from "drizzle-orm";
import type { Db } from "~/db/client.server";
import type { RealmSlug } from "~/realms/schema";
import { groupPath, taxonPath, variantPath } from "./paths";
import { careGroups, hobbyNames, taxa, variants } from "./schema";

import type { IndexEntry } from "./indexes";

async function entries(db: Db, realm: RealmSlug): Promise<IndexEntry[]> {
  const firstName = sql<string | null>`(select ${hobbyNames.name} from ${hobbyNames} where ${hobbyNames.taxonId} = ${taxa.id} order by ${hobbyNames.id} limit 1)`;
  const [groups, taxonRows, variantRows] = await Promise.all([
    db.select().from(careGroups).where(sql`${realm} = any(${careGroups.realms})`),
    db
      .select({ slug: taxa.slug, rank: taxa.rank, scientificName: taxa.scientificName, name: firstName, createdAt: taxa.createdAt })
      .from(taxa)
      .where(eq(taxa.realm, realm)),
    db
      .select({ slug: variants.slug, name: variants.name, kind: variants.kind, taxonSlug: taxa.slug, createdAt: variants.createdAt })
      .from(variants)
      .innerJoin(taxa, eq(taxa.id, variants.taxonId))
      .where(eq(taxa.realm, realm)),
  ]);
  return [
    ...groups.map((g) => ({ name: g.name, sub: "care guide", to: groupPath(realm, g.slug), createdAt: g.createdAt })),
    ...taxonRows.map((t) => ({
      name: t.name ?? t.scientificName,
      sub: t.name ? t.scientificName : t.rank,
      to: taxonPath(realm, t.slug),
      createdAt: t.createdAt,
    })),
    ...variantRows.map((v) => ({
      name: v.name,
      sub: v.kind,
      to: variantPath(realm, v.taxonSlug, v.slug),
      createdAt: v.createdAt,
    })),
  ];
}

/** Names that start with anything but a letter are together under "other". */
export async function aToZ(db: Db, realm: RealmSlug): Promise<{ letter: string; entries: IndexEntry[] }[]> {
  const sorted = (await entries(db, realm)).sort((a, b) => a.name.localeCompare(b.name));
  const byLetter = new Map<string, IndexEntry[]>();
  for (const e of sorted) {
    const first = e.name.charAt(0).toLowerCase();
    const letter = /[a-z]/.test(first) ? first : "other";
    byLetter.set(letter, [...(byLetter.get(letter) ?? []), e]);
  }
  return [...byLetter.entries()].map(([letter, list]) => ({ letter, entries: list }));
}

export async function newest(db: Db, realm: RealmSlug, limit = 60): Promise<IndexEntry[]> {
  return (await entries(db, realm)).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || a.name.localeCompare(b.name)).slice(0, limit);
}

