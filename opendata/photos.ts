// DESIGN.md §13: which open photos a page gets, and in what order.
import type { Photo } from "~/catalogue/schema";
import type { FetchJson } from "./fetch";
import { sightingPhotos } from "./inaturalist";
import type { WikidataEntry } from "./wikidata";
import { categoryPhotos, photo } from "./wikimedia";

export const PHOTOS_PER_PAGE = 8;
// A Commons category is often one person's run of near-identical shots, so it only gets half the page
// unless iNaturalist leaves room.
const COMMONS_FIRST = 4;

const distinct = (photos: readonly Photo[]) => photos.filter((p, i) => photos.findIndex((q) => q.page === p.page) === i);

/** The picture Wikidata chose, then a mix of Commons and iNaturalist. */
export async function speciesPhotos(get: FetchJson, entry: WikidataEntry, fromTaxon: readonly Photo[]): Promise<Photo[]> {
  const [chosen, category] = await Promise.all([
    entry.image === undefined ? undefined : photo(get, entry.image),
    entry.category === undefined ? [] : categoryPhotos(get, entry.category),
  ]);
  const commons = distinct([...(chosen ? [chosen] : []), ...category]);
  const room = PHOTOS_PER_PAGE - Math.min(commons.length, COMMONS_FIRST);
  const sightings =
    entry.inatId === undefined || fromTaxon.length >= room ? [] : await sightingPhotos(get, entry.inatId, PHOTOS_PER_PAGE);
  return distinct([...commons.slice(0, COMMONS_FIRST), ...distinct([...fromTaxon, ...sightings]).slice(0, room), ...commons]).slice(0, PHOTOS_PER_PAGE);
}
