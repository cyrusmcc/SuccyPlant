// DESIGN.md §13: common names, the article and where the photos are, from Wikidata (CC0), found by GBIF key.
import { z } from "zod";
import type { FetchJson } from "./fetch";

const ENDPOINT = "https://query.wikidata.org/sparql";

const answer = z.object({
  results: z.object({
    bindings: z.array(
      z.object({
        item: z.object({ value: z.string() }),
        gbif: z.object({ value: z.string() }),
        name: z.object({ value: z.string() }).optional(),
        article: z.object({ value: z.string() }).optional(),
        image: z.object({ value: z.string() }).optional(),
        category: z.object({ value: z.string() }).optional(),
        inat: z.object({ value: z.string() }).optional(),
      }),
    ),
  }),
});

export type WikidataEntry = {
  id: string;
  names: string[];
  article?: string;
  image?: string;
  /** The Commons category of the species' pictures. */
  category?: string;
  /** The species' iNaturalist taxon. */
  inatId?: number;
};

const BATCH = 40;

type Wanted = { key: number; canonical: string };

/**
 * Finds each species by its GBIF key or, failing that, by its scientific name: Wikidata often links
 * a species to an older GBIF key, and the name still finds it.
 */
export function query(species: readonly Wanted[]): string {
  const values = species.map((s) => `("${s.key}" "${s.canonical.replace(/"/g, "")}")`).join(" ");
  return `SELECT ?item ?gbif ?name ?article ?image ?category ?inat WHERE {
  VALUES (?gbif ?taxon) { ${values} }
  { ?item wdt:P846 ?gbif. } UNION { ?item wdt:P225 ?taxon. }
  OPTIONAL { ?item wdt:P1843 ?name. FILTER(LANG(?name) = "en") }
  OPTIONAL { ?article schema:about ?item; schema:isPartOf <https://en.wikipedia.org/>. }
  OPTIONAL { ?item wdt:P18 ?image. }
  OPTIONAL { ?item wdt:P373 ?category. }
  OPTIONAL { ?item wdt:P3151 ?inat. }
}`;
}

/** What Wikidata knows of each species, keyed by GBIF key. One query per batch of species, never per page. */
export async function entriesFor(get: FetchJson, species: readonly Wanted[]): Promise<Map<number, WikidataEntry>> {
  const found = new Map<number, WikidataEntry>();
  for (let i = 0; i < species.length; i += BATCH) {
    const batch = species.slice(i, i + BATCH);
    const a = answer.parse(await get(`${ENDPOINT}?format=json&query=${encodeURIComponent(query(batch))}`));
    for (const b of a.results.bindings) {
      const key = Number(b.gbif.value);
      const entry = found.get(key) ?? { id: b.item.value.split("/").at(-1) ?? b.item.value, names: [] };
      const name = b.name?.value.toLowerCase();
      if (name && !entry.names.includes(name)) entry.names.push(name);
      if (b.article) entry.article ??= decodeURIComponent(b.article.value.split("/wiki/").at(-1) ?? "");
      if (b.image) entry.image ??= decodeURIComponent(b.image.value.split("/Special:FilePath/").at(-1) ?? "");
      if (b.category) entry.category ??= b.category.value;
      if (b.inat) entry.inatId ??= Number(b.inat.value);
      found.set(key, entry);
    }
  }
  return found;
}
