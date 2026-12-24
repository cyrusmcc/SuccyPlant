// DESIGN.md §13: which photos a page gets, and in what order.
import type { Photo } from "~/catalogue/schema";
import type { FetchJson } from "./fetch";
import { gbifPhotos } from "./gbif-media";
import { sightingPhotos, taxonNamed, taxonPhotos } from "./inaturalist";
import { isOpen } from "./licence";
import { openverseUntilSpent } from "./openverse";
import type { WikidataEntry } from "./wikidata";
import { categoryPhotos, photo, titledPhotos } from "./wikimedia";

export const PHOTOS_PER_PAGE = 8;
/** Below this a page looks bare, and the slower and less certain sources are asked too. */
export const FEW = 3;
// A Commons category is often one person's run of near-identical shots, so it only gets half the page
// unless iNaturalist leaves room.
const COMMONS_FIRST = 4;

export type Subject = { name: string; gbifKey: number | undefined } & Pick<WikidataEntry, "image" | "category" | "inatId">;
export type PhotoFinder = (subject: Subject, fromTaxon?: readonly Photo[]) => Promise<Photo[]>;

const distinct = (photos: readonly Photo[]) => photos.filter((p, i) => photos.findIndex((q) => q.page === p.page) === i);

/**
 * The species' taxon on iNaturalist and the photos that stand for it. Wikidata sometimes links a taxon
 * iNaturalist has since removed, and asking for its sightings is an error, so then it is found by name.
 */
async function onInaturalist(get: FetchJson, { name, inatId }: Subject, fromTaxon: readonly Photo[] | undefined) {
  const linked = fromTaxon ?? (inatId === undefined ? undefined : (await taxonPhotos(get, [inatId])).get(inatId));
  if (linked) return { inatId, picked: linked };
  const byName = await taxonNamed(get, name);
  return { inatId: byName, picked: byName === undefined ? [] : ((await taxonPhotos(get, [byName])).get(byName) ?? []) };
}

/**
 * Finds a species' photos: the picture Wikidata chose, then a mix of Commons and iNaturalist. When
 * that leaves the page bare it asks wider, one source at a time, and turns to photos licensed for
 * non-commercial use last.
 */
export function photoFinder(get: FetchJson): PhotoFinder {
  const openverse = openverseUntilSpent();
  return async (subject, fromTaxon) => {
    const { name, gbifKey, image, category } = subject;
    const [chosen, sorted] = await Promise.all([
      image === undefined ? undefined : photo(get, image),
      category === undefined ? [] : categoryPhotos(get, category),
    ]);
    const commons = distinct([...(chosen ? [chosen] : []), ...sorted]);
    const { inatId, picked } = await onInaturalist(get, subject, fromTaxon);
    const room = PHOTOS_PER_PAGE - Math.min(commons.length, COMMONS_FIRST);
    const inat = picked.filter((p) => isOpen(p.licence));
    if (inatId !== undefined && inat.length < room) inat.push(...(await sightingPhotos(get, inatId, true)));

    let found = distinct([...commons.slice(0, COMMONS_FIRST), ...distinct(inat).slice(0, room), ...commons]);
    const restricted = picked.filter((p) => !isOpen(p.licence));
    const wider = [
      () => titledPhotos(get, name),
      () => (gbifKey === undefined ? Promise.resolve([]) : gbifPhotos(get, gbifKey)),
      () => openverse(get, name),
    ];
    for (const ask of wider) {
      if (found.length >= FEW) break;
      const more = await ask();
      found = distinct([...found, ...more.filter((p) => isOpen(p.licence))]);
      restricted.push(...more.filter((p) => !isOpen(p.licence)));
    }
    if (found.length < FEW) {
      if (inatId !== undefined && restricted.length < FEW) restricted.push(...(await sightingPhotos(get, inatId, false)));
      found = distinct([...found, ...distinct(restricted).slice(0, FEW)]);
    }
    return found.slice(0, PHOTOS_PER_PAGE);
  };
}
