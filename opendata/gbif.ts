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

const match = z.object({
  usageKey: z.number().optional(),
  acceptedUsageKey: z.number().optional(),
  rank: z.string().optional(),
  status: z.string().optional(),
  class: z.string().optional(),
  matchType: z.string(),
});

/** `name` is lower case, as nichepedia writes it; `canonical` is GBIF's own spelling, which Wikidata matches. */
export type GbifSpecies = { key: number; name: string; canonical: string };

/** Where in the tree a realm's genera sit, to tell a genus from another with the same name. */
export type GroupHint = { kingdom: string; class?: string };

/**
 * The backbone key of a genus, or undefined when no accepted genus of that name sits where the hint
 * says. GBIF's name match gives up on names shared across kingdoms (Caridina is one), so this
 * searches and picks by kingdom and class first. The match is asked after that, for a genus the
 * backbone marks doubtful though everyone uses it (Euphorbia is one), which the search leaves out.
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
  if (inClass[0]) return inClass[0].key;
  const m = match.parse(await get(`${API}/species/match?strict=true&rank=GENUS&kingdom=${hint.kingdom}&name=${encodeURIComponent(name)}`));
  const usable = m.matchType === "EXACT" && m.rank === "GENUS" && m.status === "DOUBTFUL" && (hint.class === undefined || same(m.class, hint.class));
  return usable ? m.usageKey : undefined;
}

/** Every accepted species under a genus in the backbone. */
export async function speciesUnder(get: FetchJson, key: number): Promise<GbifSpecies[]> {
  const found: GbifSpecies[] = [];
  for (let offset = 0; ; offset += 100) {
    const p = page.parse(
      await get(`${API}/species/search?datasetKey=${BACKBONE}&higherTaxonKey=${key}&rank=SPECIES&status=ACCEPTED&limit=100&offset=${offset}`),
    );
    for (const r of p.results) {
      if (r.rank === "SPECIES" && r.taxonomicStatus === "ACCEPTED" && r.canonicalName) found.push({ key: r.key, name: r.canonicalName.toLowerCase(), canonical: r.canonicalName });
    }
    if (p.endOfRecords || p.results.length === 0) break;
  }
  return found;
}

export async function synonymsOf(get: FetchJson, key: number): Promise<string[]> {
  const p = synonymPage.parse(await get(`${API}/species/${key}/synonyms?limit=50`));
  return [...new Set(p.results.flatMap((r) => (r.canonicalName ? [r.canonicalName.toLowerCase()] : [])))];
}

/** The accepted species a name means today, following a synonym to the name it moved to. */
export async function speciesKey(get: FetchJson, name: string, hint: GroupHint): Promise<number | undefined> {
  const m = match.parse(await get(`${API}/species/match?strict=true&rank=SPECIES&kingdom=${hint.kingdom}&name=${encodeURIComponent(name)}`));
  return m.matchType === "EXACT" && m.rank === "SPECIES" ? (m.acceptedUsageKey ?? m.usageKey) : undefined;
}
