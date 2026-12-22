// DESIGN.md §13: taxonomy and synonyms from the GBIF Backbone Taxonomy (CC BY 4.0).
import { z } from "zod";
import type { FetchJson } from "./fetch";

const API = "https://api.gbif.org/v1";
const BACKBONE = "d7dddbf4-2cf0-4f39-9b2a-bb099caae36c";

const match = z.object({ usageKey: z.number().optional(), rank: z.string().optional(), matchType: z.string() });
const page = z.object({
  endOfRecords: z.boolean(),
  results: z.array(z.object({ key: z.number(), canonicalName: z.string().optional(), rank: z.string(), taxonomicStatus: z.string().optional() })),
});
const synonymPage = z.object({ results: z.array(z.object({ canonicalName: z.string().optional() })) });

export type GbifSpecies = { key: number; name: string };

/** The backbone key of a genus, or undefined when GBIF has no exact match for the name. */
export async function genusKey(get: FetchJson, name: string): Promise<number | undefined> {
  const m = match.parse(await get(`${API}/species/match?rank=GENUS&strict=true&name=${encodeURIComponent(name)}`));
  return m.matchType === "EXACT" && m.rank === "GENUS" ? m.usageKey : undefined;
}

/** Accepted species under a genus in the backbone, up to a limit. */
export async function speciesUnder(get: FetchJson, key: number, limit: number): Promise<GbifSpecies[]> {
  const found: GbifSpecies[] = [];
  for (let offset = 0; found.length < limit; offset += 100) {
    const p = page.parse(
      await get(`${API}/species/search?datasetKey=${BACKBONE}&higherTaxonKey=${key}&rank=SPECIES&status=ACCEPTED&limit=100&offset=${offset}`),
    );
    for (const r of p.results) {
      if (r.rank === "SPECIES" && r.taxonomicStatus === "ACCEPTED" && r.canonicalName) found.push({ key: r.key, name: r.canonicalName.toLowerCase() });
    }
    if (p.endOfRecords || p.results.length === 0) break;
  }
  return found.slice(0, limit);
}

export async function synonymsOf(get: FetchJson, key: number): Promise<string[]> {
  const p = synonymPage.parse(await get(`${API}/species/${key}/synonyms?limit=50`));
  return [...new Set(p.results.flatMap((r) => (r.canonicalName ? [r.canonicalName.toLowerCase()] : [])))];
}
