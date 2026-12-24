// DESIGN.md §2.6: search by any name a page goes by, hobby, scientific or outdated.
import { sql } from "drizzle-orm";
import { taxonCovers, variantCovers } from "~/catalogue/photos.server";
import type { Photo } from "~/catalogue/schema";
import type { Db } from "~/db/client.server";
import { realms } from "~/realms/realms";
import type { Realm, RealmSlug } from "~/realms/schema";
import { sectionPath, sections } from "~/realms/sections";

const LIMIT = 60;

type Row = { realm: RealmSlug; path: string; title: string; name: string; scientific: string | null; taxonId: number | null; variantId: number | null };
/** `sub` tells pages with the same title apart: the name that matched when it isn't the title, else the scientific name. */
export type Hit = { path: string; title: string; sub: string | undefined; cover: Photo | undefined };
export type RealmHits = { realm: Realm; shelves: { name: string; to: string }[]; hits: Hit[] };

const likeLiteral = (text: string) => text.replace(/[\\%_]/g, (c) => `\\${c}`);

/** Pages with a name containing the words, closest first: the whole name, then its start, then the start of a word. */
async function pagesNamed(db: Db, words: string): Promise<Row[]> {
  const q = likeLiteral(words);
  const { rows } = await db.execute<Row>(sql`
    with names as (
      select t.realm::text as realm, '/' || t.realm || '/' || t.slug as path, n.name, t.scientific_name as scientific, t.id as "taxonId", null::int as "variantId"
      from taxa t cross join lateral (
        select t.scientific_name as name union all select unnest(t.synonyms)
        union all select h.name from hobby_names h where h.taxon_id = t.id
      ) n
      union all
      select t.realm::text, '/' || t.realm || '/' || t.slug || '/' || v.slug, n.name, null, null, v.id
      from variants v join taxa t on t.id = v.taxon_id cross join lateral (
        select v.name as name union all select h.name from hobby_names h where h.variant_id = v.id
      ) n
      union all
      select t.realm::text, '/' || t.realm || '/' || t.slug || '/genes/' || g.slug, g.name, null, null, null
      from genes g join taxa t on t.id = g.taxon_id
      union all
      select r::text, '/' || r || '/care/' || c.slug, c.name, null, null, null from care_groups c, unnest(c.realms) r
    ),
    ranked as (
      select *, case
        when lower(name) = lower(${words}) then 0
        when name ilike ${`${q}%`} then 1
        when name ilike ${`% ${q}%`} then 2
        else 3 end as rank
      from names where name ilike ${`%${q}%`}
    ),
    best as (select distinct on (path) * from ranked order by path, rank, length(name), name)
    select b.realm, b.path, b.name, b.scientific, b."taxonId", b."variantId",
      coalesce((select l.from_title from page_links l where l.from_path = b.path limit 1), b.name) as title
    from best b order by b.rank, length(b.name), b.path limit ${LIMIT}`);
  return rows;
}

const present = <T>(xs: readonly (T | null)[]): T[] => xs.filter((x): x is T => x !== null);

/** Everything found, kept apart by realm, with the realm of the closest match first. */
export async function search(db: Db, words: string): Promise<RealmHits[]> {
  const rows = await pagesNamed(db, words);
  const [ofTaxa, ofVariants] = await Promise.all([
    taxonCovers(db, present(rows.map((r) => r.taxonId))),
    variantCovers(db, present(rows.map((r) => r.variantId))),
  ]);
  const found = realms.map((realm): RealmHits => ({
    realm,
    shelves: sections[realm.slug]
      .filter((s) => s.name.includes(words.toLowerCase()))
      .map((s) => ({ name: s.name, to: sectionPath(realm.slug, s.name) })),
    hits: rows
      .filter((r) => r.realm === realm.slug)
      .map((r) => ({
        path: r.path,
        title: r.title,
        sub: [r.name, r.scientific].find((n) => n !== null && n.toLowerCase() !== r.title.toLowerCase()) ?? undefined,
        cover: (r.taxonId === null ? undefined : ofTaxa.get(r.taxonId)) ?? (r.variantId === null ? undefined : ofVariants.get(r.variantId)),
      })),
  }));
  const firstAt = (h: RealmHits) => (h.shelves.length > 0 ? -1 : rows.findIndex((r) => r.realm === h.realm.slug));
  return found.filter((h) => h.shelves.length + h.hits.length > 0).sort((a, b) => firstAt(a) - firstAt(b));
}
