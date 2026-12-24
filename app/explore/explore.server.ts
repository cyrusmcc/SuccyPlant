// DESIGN.md §11: random page and keep going, both drawn from the links between pages.
import { sql } from "drizzle-orm";
import type { Db } from "~/db/client.server";
import type { RealmSlug } from "~/realms/schema";
import { currentKeeper } from "~/auth/auth.server";
import { countLinksTo } from "~/catalogue/links.server";
import { favouriteState } from "~/lists/queries.server";
import type { TrailEntry } from "./trail";

const NEARBY_LIMIT = 12;

/** Any page in the realm, or on the whole site without one. Nothing while there are no pages. */
export async function randomPage(db: Db, realm?: RealmSlug): Promise<string | undefined> {
  const { rows } = await db.execute<{ path: string }>(sql`
    select path from (select distinct from_path as path from page_links where from_path like ${realm ? `/${realm}/%` : "/%"}) pages
    order by random() limit 1`);
  return rows[0]?.path;
}

/**
 * Pages one and two links away, either direction, the farther ones first because they are the ones
 * a reader wouldn't find from here alone. Ordered by path so the server and the browser agree.
 */
export async function nearby(db: Db, path: string): Promise<TrailEntry[]> {
  const { rows } = await db.execute<TrailEntry>(sql`
    with edges as (
      select from_path as a, to_path as b from page_links
      union select to_path, from_path from page_links
    ),
    hop1 as (select distinct b as path from edges where a = ${path}),
    hop2 as (
      select distinct e.b as path from edges e join hop1 on e.a = hop1.path
      where e.b <> ${path} and e.b not in (select path from hop1)
    ),
    titles as (select distinct on (from_path) from_path as path, from_title as title from page_links)
    select t.path, t.title from (
      select path, 2 as hops from hop2 union all select path, 1 from hop1
    ) n join titles t on t.path = n.path
    order by n.hops desc, t.path
    limit ${NEARBY_LIMIT}`);
  return rows;
}

/** Everything around a catalogue page's own content, read together: its favourites and its foot. */
export async function pageFoot(db: Db, path: string, request: Request) {
  const keeper = await currentKeeper(request);
  const [linksHere, near, favourite] = await Promise.all([
    countLinksTo(db, path),
    nearby(db, path),
    favouriteState(db, keeper?.id ?? null, path),
  ]);
  return { linksHere, nearby: near, favourite };
}
