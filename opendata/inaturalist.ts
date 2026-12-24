// DESIGN.md §13: photos keepers and naturalists shared on iNaturalist.
import { z } from "zod";
import type { Photo } from "~/catalogue/schema";
import type { FetchJson } from "./fetch";
import { isOpen } from "./licence";

const API = "https://api.inaturalist.org/v1";
const BATCH = 30;

// A photo with no licence, or one that forbids changes (cropping included), is left out.
const LICENCES: Readonly<Record<string, string>> = {
  cc0: "cc0",
  "cc-by": "cc by 4.0",
  "cc-by-sa": "cc by-sa 4.0",
  "cc-by-nc": "cc by-nc 4.0",
  "cc-by-nc-sa": "cc by-nc-sa 4.0",
};
const codes = (open: boolean) => Object.keys(LICENCES).filter((code) => isOpen(LICENCES[code] ?? "") === open).join(",");

const inatPhoto = z.object({ id: z.number(), url: z.string().nullish(), license_code: z.string().nullish(), attribution: z.string().nullish() });
const taxaAnswer = z.object({ results: z.array(z.object({ id: z.number(), taxon_photos: z.array(z.object({ photo: inatPhoto })).default([]) })) });
const named = z.object({ results: z.array(z.object({ id: z.number(), name: z.string(), matched_term: z.string().nullish() })) });
const observations = z.object({ results: z.array(z.object({ photos: z.array(inatPhoto).default([]) })) });

/** The photographer in an attribution such as "(c) jo, some rights reserved (CC BY)". */
export function photographer(attribution: string): string {
  const uploader = /uploaded by (.+)$/i.exec(attribution)?.[1];
  const named = /^(?:\(c\)\s*)?(.+?),\s*(?:some|no|all) rights reserved/i.exec(attribution)?.[1];
  return (named ?? uploader ?? "").trim();
}

function credited(p: z.infer<typeof inatPhoto>): Photo | undefined {
  const licence = LICENCES[p.license_code ?? ""];
  const credit = photographer(p.attribution ?? "");
  if (!p.url || licence === undefined || credit === "") return undefined;
  return {
    url: p.url.replace("/square.", "/medium."),
    page: `https://www.inaturalist.org/photos/${p.id}`,
    credit,
    licence,
    source: "inaturalist",
  };
}

/** The usable photos among those chosen to stand for each taxon, keyed by iNaturalist taxon. */
export async function taxonPhotos(get: FetchJson, ids: readonly number[]): Promise<Map<number, Photo[]>> {
  const found = new Map<number, Photo[]>();
  for (let i = 0; i < ids.length; i += BATCH) {
    const answer = taxaAnswer.parse(await get(`${API}/taxa/${ids.slice(i, i + BATCH).join(",")}`));
    for (const t of answer.results) found.set(t.id, t.taxon_photos.flatMap((p) => credited(p.photo) ?? []));
  }
  return found;
}

/** The taxon iNaturalist knows by a name, old names included, when Wikidata doesn't link one. */
export async function taxonNamed(get: FetchJson, name: string): Promise<number | undefined> {
  const found = named.parse(await get(`${API}/taxa?rank=species&is_active=true&per_page=5&q=${encodeURIComponent(name)}`));
  return found.results.find((t) => [t.name, t.matched_term].some((n) => n?.toLowerCase() === name.toLowerCase()))?.id;
}

/**
 * Photos from the best-liked sightings whose name someone else agreed with, one from each so they
 * aren't all of one animal. Not only "research grade", which leaves out everything grown or kept.
 */
export async function sightingPhotos(get: FetchJson, id: number, open: boolean): Promise<Photo[]> {
  const url = `${API}/observations?taxon_id=${id}&photo_license=${codes(open)}&identifications=most_agree&order_by=votes&per_page=8`;
  return observations.parse(await get(url)).results.flatMap((o) => o.photos.flatMap((p) => credited(p) ?? []).slice(0, 1));
}
