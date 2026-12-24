// DESIGN.md §13: reads every layer for a realm's hobby groups. Nothing here touches the database.
import type { Photo } from "~/catalogue/schema";
import type { FetchJson } from "./fetch";
import { genusKey, speciesKey, speciesUnder, synonymsOf, type GroupHint } from "./gbif";
import { taxonPhotos } from "./inaturalist";
import type { PhotoFinder } from "./photos";
import { entriesFor } from "./wikidata";
import { intro } from "./wikimedia";

export type ImportedSpecies = {
  name: string;
  gbifKey: number;
  wikidataId: string;
  names: string[];
  synonyms: string[];
  summary?: string;
  photos: Photo[];
};

export type ImportedGenus = { name: string; gbifKey: number; species: ImportedSpecies[] };

type Options = { limit: number; find: PhotoFinder; done?: ReadonlySet<string> };

/**
 * A species is kept only when Wikipedia has an article on it: the plainest sign that people other
 * than taxonomists know it, which keeps a ten-thousand-species genus down to the ones kept. Those
 * named in `done` are left out, so a second run picks up where the first one stopped.
 */
export async function gatherGenus(get: FetchJson, name: string, hint: GroupHint, { limit, find, done }: Options): Promise<ImportedGenus | undefined> {
  const key = await genusKey(get, name, hint);
  if (key === undefined) return undefined;
  const found = await speciesUnder(get, key);
  const wiki = await entriesFor(get, found);
  const kept = found
    .flatMap((s) => {
      const entry = wiki.get(s.key);
      return entry?.article === undefined ? [] : [{ s, entry, article: entry.article }];
    })
    .slice(0, limit)
    .filter(({ s }) => !done?.has(s.name));
  const inat = await taxonPhotos(get, [...new Set(kept.flatMap(({ entry }) => entry.inatId ?? []))]);
  const species: ImportedSpecies[] = [];
  for (const { s, entry, article } of kept) {
    const [summary, photos, synonyms] = await Promise.all([
      intro(get, article),
      find({ ...entry, name: s.canonical, gbifKey: s.key }, entry.inatId === undefined ? undefined : inat.get(entry.inatId)),
      synonymsOf(get, s.key),
    ]);
    species.push({
      name: s.name,
      gbifKey: s.key,
      wikidataId: entry.id,
      names: entry.names,
      synonyms,
      photos,
      ...(summary ? { summary } : {}),
    });
  }
  return { name, gbifKey: key, species };
}

/** Photos for a page that is already in the catalogue, whatever name or genus it was filed under. */
export async function gatherPhotos(get: FetchJson, name: string, hint: GroupHint, find: PhotoFinder): Promise<Photo[]> {
  const canonical = name.charAt(0).toUpperCase() + name.slice(1);
  const key = await speciesKey(get, canonical, hint);
  const entry = key === undefined ? undefined : (await entriesFor(get, [{ key, canonical }])).get(key);
  return find({ ...entry, name: canonical, gbifKey: key });
}
