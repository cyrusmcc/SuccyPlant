// DESIGN.md §13: photos of living plants and animals from GBIF's other publishers, Pl@ntNet above all.
import { createHash } from "node:crypto";
import { z } from "zod";
import type { Photo } from "~/catalogue/schema";
import type { FetchJson } from "./fetch";
import { fromUrl, isUsable } from "./licence";

const API = "https://api.gbif.org/v1";
const text = z.string().optional();
const occurrences = z.object({
  results: z.array(
    z.object({
      key: z.number(),
      media: z.array(z.object({ type: text, identifier: text, license: text, creator: text, rightsHolder: text })).default([]),
    }),
  ),
});

/** Sightings and kept specimens only: no herbarium sheets or jars. One photo from each. */
export async function gbifPhotos(get: FetchJson, key: number): Promise<Photo[]> {
  const url = `${API}/occurrence/search?taxonKey=${key}&mediaType=StillImage&basisOfRecord=HUMAN_OBSERVATION&basisOfRecord=LIVING_SPECIMEN&limit=50`;
  return occurrences.parse(await get(url)).results.flatMap((o) => {
    for (const m of o.media) {
      const licence = fromUrl(m.license ?? "");
      const credit = (m.rightsHolder ?? m.creator ?? "").trim();
      // iNaturalist's own photos are here too, and are already read from iNaturalist itself.
      if (m.type !== "StillImage" || !m.identifier || m.identifier.includes("inaturalist") || credit === "" || !licence || !isUsable(licence)) continue;
      const hash = createHash("md5").update(m.identifier).digest("hex");
      return [
        {
          url: `${API}/image/cache/500x/occurrence/${o.key}/media/${hash}`,
          page: `https://www.gbif.org/occurrence/${o.key}`,
          credit,
          licence,
          source: m.identifier.includes("plantnet") ? "pl@ntnet" : "gbif",
        },
      ];
    }
    return [];
  });
}
