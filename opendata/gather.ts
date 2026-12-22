// DESIGN.md §13: reads every layer for a realm's hobby groups. Nothing here touches the database.
import type { Photo } from "~/catalogue/schema";
import type { FetchJson } from "./fetch";
import { genusKey, speciesUnder, synonymsOf, type GroupHint } from "./gbif";
import { entriesFor } from "./wikidata";
import { intro, photo } from "./wikimedia";

export type ImportedSpecies = {
  name: string;
  gbifKey: number;
  wikidataId: string;
  names: string[];
  synonyms: string[];
  summary?: string;
  photo?: Photo;
};

export type ImportedGenus = { name: string; gbifKey: number; species: ImportedSpecies[] };

/**
 * A species is kept only when Wikipedia has an article on it: the plainest sign that people other
 * than taxonomists know it, which keeps a ten-thousand-species genus down to the ones kept.
 */
export async function gatherGenus(get: FetchJson, name: string, hint: GroupHint, limit: number): Promise<ImportedGenus | undefined> {
  const key = await genusKey(get, name, hint);
  if (key === undefined) return undefined;
  const found = await speciesUnder(get, key, limit);
  const wiki = await entriesFor(get, found);
  const species: ImportedSpecies[] = [];
  for (const s of found) {
    const entry = wiki.get(s.key);
    if (!entry?.article) continue;
    const [summary, image, synonyms] = await Promise.all([
      intro(get, entry.article),
      entry.image ? photo(get, entry.image) : undefined,
      synonymsOf(get, s.key),
    ]);
    species.push({
      name: s.name,
      gbifKey: s.key,
      wikidataId: entry.id,
      names: entry.names,
      synonyms,
      ...(summary ? { summary } : {}),
      ...(image ? { photo: image } : {}),
    });
  }
  return { name, gbifKey: key, species };
}
