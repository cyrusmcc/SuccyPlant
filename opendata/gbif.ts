// DESIGN.md §13: taxonomy and synonyms from the GBIF Backbone Taxonomy (CC BY 4.0).
import { z } from "zod";
import type { FetchJson } from "./fetch";

const API = "https://api.gbif.org/v1";
const BACKBONE = "d7dddbf4-2cf0-4f39-9b2a-bb099caae36c";

const genera = z.object({
  results: z.array(
    z.object({
      key: z.number(),
      canonicalName: z.string().optional(),
      rank: z.string(),
      taxonomicStatus: z.string().optional(),
      kingdom: z.string().optional(),
      class: z.string().optional(),
    }),
  ),
});
const page = z.object({
  endOfRecords: z.boolean(),
  results: z.array(z.object({ key: z.number(), canonicalName: z.string().optional(), rank: z.string(), taxonomicStatus: z.string().optional() })),
});
const synonymPage = z.object({ results: z.array(z.object({ canonicalName: z.string().optional() })) });

/** `name` is lower case, as succy writes it; `canonical` is GBIF's own spelling, which Wikidata matches. */
export type GbifSpecies = { key: number; name: string; canonical: string };

/** Where in the tree a realm's genera sit, to tell a genus from another with the same name. */
export type GroupHint = { kingdom: string; class?: string };

/**
 * The backbone key of a genus, or undefined when no accepted genus of that name sits where the hint
 * says. GBIF's name match gives up on names shared across kingdoms (Caridina is one), so this
 * searches and picks by kingdom and class instead.
 */
export async function genusKey(get: FetchJson, name: string, hint: GroupHint): Promise<number | undefined> {
  const found = genera.parse(
    await get(`${API}/species/search?datasetKey=${BACKBONE}&rank=GENUS&status=ACCEPTED&limit=20&q=${encodeURIComponent(name)}`),
  );
  const same = (a: string | undefined, b: string) => a?.toLowerCase() === b.toLowerCase();
  const candidates = found.results.filter(
    (r) => r.rank === "GENUS" && r.taxonomicStatus === "ACCEPTED" && same(r.canonicalName, name) && same(r.kingdom, hint.kingdom),
  );
  const inClass = hint.class === undefined ? candidates : candidates.filter((r) => same(r.class, hint.class ?? ""));
  return inClass[0]?.key;
}

/** Accepted species under a genus in the backbone, up to a limit. */
export async function speciesUnder(get: FetchJson, key: number, limit: number): Promise<GbifSpecies[]> {
  const found: GbifSpecies[] = [];
  for (let offset = 0; found.length < limit; offset += 100) {
    const p = page.parse(
      await get(`${API}/species/search?datasetKey=${BACKBONE}&higherTaxonKey=${key}&rank=SPECIES&status=ACCEPTED&limit=100&offset=${offset}`),
    );
    for (const r of p.results) {
      if (r.rank === "SPECIES" && r.taxonomicStatus === "ACCEPTED" && r.canonicalName) found.push({ key: r.key, name: r.canonicalName.toLowerCase(), canonical: r.canonicalName });
    }
    if (p.endOfRecords || p.results.length === 0) break;
  }
  return found.slice(0, limit);
}

export async function synonymsOf(get: FetchJson, key: number): Promise<string[]> {
  const p = synonymPage.parse(await get(`${API}/species/${key}/synonyms?limit=50`));
  return [...new Set(p.results.flatMap((r) => (r.canonicalName ? [r.canonicalName.toLowerCase()] : [])))];
}
