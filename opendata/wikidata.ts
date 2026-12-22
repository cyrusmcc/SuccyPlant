// DESIGN.md §13: common names, the article and the photo from Wikidata (CC0), found by GBIF key.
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
      }),
    ),
  }),
});

export type WikidataEntry = { id: string; names: string[]; article?: string; image?: string };

export function query(gbifKeys: readonly number[]): string {
  const values = gbifKeys.map((k) => `"${k}"`).join(" ");
  return `SELECT ?item ?gbif ?name ?article ?image WHERE {
  VALUES ?gbif { ${values} }
  ?item wdt:P846 ?gbif.
  OPTIONAL { ?item wdt:P1843 ?name. FILTER(LANG(?name) = "en") }
  OPTIONAL { ?article schema:about ?item; schema:isPartOf <https://en.wikipedia.org/>. }
  OPTIONAL { ?item wdt:P18 ?image. }
}`;
}

/** What Wikidata knows of each species, keyed by GBIF key. One query per batch, never per page. */
export async function entriesFor(get: FetchJson, gbifKeys: readonly number[]): Promise<Map<number, WikidataEntry>> {
  const found = new Map<number, WikidataEntry>();
  for (let i = 0; i < gbifKeys.length; i += 100) {
    const batch = gbifKeys.slice(i, i + 100);
    const a = answer.parse(await get(`${ENDPOINT}?format=json&query=${encodeURIComponent(query(batch))}`));
    for (const b of a.results.bindings) {
      const key = Number(b.gbif.value);
      const entry = found.get(key) ?? { id: b.item.value.split("/").at(-1) ?? b.item.value, names: [] };
      const name = b.name?.value.toLowerCase();
      if (name && !entry.names.includes(name)) entry.names.push(name);
      if (b.article) entry.article ??= decodeURIComponent(b.article.value.split("/wiki/").at(-1) ?? "");
      if (b.image) entry.image ??= decodeURIComponent(b.image.value.split("/Special:FilePath/").at(-1) ?? "");
      found.set(key, entry);
    }
  }
  return found;
}
