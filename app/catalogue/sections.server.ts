// DESIGN.md §2.3: a realm's shelves, each genus as a card with a picture and the names people know it by.
import { and, eq, isNull } from "drizzle-orm";
import type { Db } from "~/db/client.server";
import type { RealmSlug } from "~/realms/schema";
import { sections } from "~/realms/sections";
import { namesFor } from "./names.server";
import { taxonCovers } from "./photos.server";
import { type Photo, taxa } from "./schema";

const NAMES_ON_A_CARD = 3;

export type GenusCard = { slug: string; name: string; known: string[]; size: number; cover: Photo | undefined };
export type RealmSection = { name: string; cards: GenusCard[] };

/** The shelves with something on them; anything filed nowhere goes on a last one, so no page is out of reach. */
export async function realmSections(db: Db, realm: RealmSlug): Promise<RealmSection[]> {
  const tops = await db
    .select({ id: taxa.id, slug: taxa.slug, name: taxa.scientificName })
    .from(taxa)
    .where(and(eq(taxa.realm, realm), isNull(taxa.parentId)))
    .orderBy(taxa.scientificName);
  const species = await db
    .select({ id: taxa.id, parentId: taxa.parentId, careGroupId: taxa.careGroupId })
    .from(taxa)
    .where(and(eq(taxa.realm, realm), eq(taxa.rank, "species")))
    .orderBy(taxa.careGroupId, taxa.scientificName);
  const names = await namesFor(db, "taxonId", [...tops, ...species].map((t) => t.id));
  const covers = await taxonCovers(db, tops.map((t) => t.id));

  const cards = new Map(
    tops.map((t) => {
      const members = species.filter((s) => s.parentId === t.id);
      const known = [t.id, ...members.map((m) => m.id)].flatMap((id) => names.get(id)?.slice(0, 1) ?? []);
      return [t.name, { slug: t.slug, name: t.name, known: [...new Set(known)].slice(0, NAMES_ON_A_CARD), size: members.length, cover: covers.get(t.id) }];
    }),
  );
  const filed = new Set(sections[realm].flatMap((s) => s.genera));
  return [
    ...sections[realm].map((s) => ({ name: s.name, cards: s.genera.flatMap((g) => cards.get(g) ?? []) })),
    { name: "and the rest", cards: [...cards.values()].filter((c) => !filed.has(c.name)) },
  ].filter((s) => s.cards.length > 0);
}
