// DESIGN.md §13: photos keepers and naturalists shared on iNaturalist under an open licence.
import { z } from "zod";
import type { Photo } from "~/catalogue/schema";
import type { FetchJson } from "./fetch";

const API = "https://api.inaturalist.org/v1";
const BATCH = 30;

// iNaturalist's default licence is CC BY-NC, and many photos have none at all: neither is open.
const OPEN_LICENCES: Readonly<Record<string, string>> = { cc0: "cc0", "cc-by": "cc by 4.0", "cc-by-sa": "cc by-sa 4.0" };

const inatPhoto = z.object({ id: z.number(), url: z.string().nullish(), license_code: z.string().nullish(), attribution: z.string().nullish() });
const taxaAnswer = z.object({ results: z.array(z.object({ id: z.number(), taxon_photos: z.array(z.object({ photo: inatPhoto })).default([]) })) });
const observations = z.object({ results: z.array(z.object({ photos: z.array(inatPhoto).default([]) })) });

/** The photographer in an attribution such as "(c) jo, some rights reserved (CC BY)". */
export function photographer(attribution: string): string {
  const uploader = /uploaded by (.+)$/i.exec(attribution)?.[1];
  const named = /^(?:\(c\)\s*)?(.+?),\s*(?:some|no|all) rights reserved/i.exec(attribution)?.[1];
  return (named ?? uploader ?? "").trim();
}

function credited(p: z.infer<typeof inatPhoto>): Photo | undefined {
  const licence = OPEN_LICENCES[p.license_code ?? ""];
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

/** The open photos among those chosen to stand for each taxon, keyed by iNaturalist taxon. */
export async function taxonPhotos(get: FetchJson, ids: readonly number[]): Promise<Map<number, Photo[]>> {
  const found = new Map<number, Photo[]>();
  for (let i = 0; i < ids.length; i += BATCH) {
    const answer = taxaAnswer.parse(await get(`${API}/taxa/${ids.slice(i, i + BATCH).join(",")}`));
    for (const t of answer.results) found.set(t.id, t.taxon_photos.flatMap((p) => credited(p.photo) ?? []));
  }
  return found;
}

/** Open photos from the best-liked confirmed sightings, one from each so they aren't all of one animal. */
export async function sightingPhotos(get: FetchJson, id: number, limit: number): Promise<Photo[]> {
  const licences = Object.keys(OPEN_LICENCES).join(",");
  const url = `${API}/observations?taxon_id=${id}&photo_license=${licences}&quality_grade=research&order_by=votes&per_page=${limit}`;
  return observations.parse(await get(url)).results.flatMap((o) => o.photos.flatMap((p) => credited(p) ?? []).slice(0, 1));
}
