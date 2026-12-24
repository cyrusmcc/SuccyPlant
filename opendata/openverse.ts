// DESIGN.md §13: Openverse searches Flickr and other openly licensed collections by text.
import { z } from "zod";
import type { Photo } from "~/catalogue/schema";
import type { FetchJson } from "./fetch";
import { isOpen } from "./licence";

const answer = z.object({
  results: z.array(
    z.object({
      title: z.string().nullish(),
      url: z.string(),
      foreign_landing_url: z.string().nullish(),
      creator: z.string().nullish(),
      license: z.string(),
      license_version: z.string().nullish(),
      source: z.string(),
      tags: z.array(z.object({ name: z.string() })).nullish(),
    }),
  ),
});

const SPOKEN: Readonly<Record<string, string>> = { cc0: "cc0", pdm: "public domain" };

/** Photos whose own title or tags give the whole name: a text search alone also returns near misses. */
export async function openversePhotos(get: FetchJson, name: string): Promise<Photo[]> {
  const url = `https://api.openverse.org/v1/images/?license=by,by-sa,cc0,pdm&category=photograph&page_size=20&q=${encodeURIComponent(`"${name}"`)}`;
  const wanted = name.toLowerCase();
  return answer.parse(await get(url)).results.flatMap((r) => {
    const licence = SPOKEN[r.license] ?? `cc ${r.license} ${r.license_version ?? ""}`.trim();
    const named = [r.title ?? "", ...(r.tags ?? []).map((t) => t.name)].some((t) => t.toLowerCase().includes(wanted));
    if (!named || !r.creator || !r.foreign_landing_url || !isOpen(licence)) return [];
    return [{ url: r.url, page: r.foreign_landing_url, credit: r.creator, licence, source: r.source }];
  });
}

/**
 * Openverse lets an unregistered client ask about two hundred questions a day. This stops short of
 * that and answers nothing from then on, so an import finishes instead of waiting for tomorrow.
 */
export function openverseWithin(budget: number): (get: FetchJson, name: string) => Promise<Photo[]> {
  let left = budget;
  return (get, name) => {
    if (left <= 0) return Promise.resolve([]);
    left -= 1;
    return openversePhotos(get, name);
  };
}
