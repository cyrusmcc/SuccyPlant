// DESIGN.md §13: Openverse searches Flickr and other openly licensed collections by text.
import { z } from "zod";
import type { Photo } from "~/catalogue/schema";
import { type FetchJson, SourceSpent } from "./fetch";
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
 * Openverse allows a client without an account only a handful of searches a day. Once it says that's
 * it, this answers nothing for the rest of the run, so an import finishes without it.
 */
export function openverseUntilSpent(): (get: FetchJson, name: string) => Promise<Photo[]> {
  let spent = false;
  return async (get, name) => {
    if (spent) return [];
    try {
      return await openversePhotos(get, name);
    } catch (error) {
      if (!(error instanceof SourceSpent)) throw error;
      console.log("openverse has no more searches for us today, carrying on without it");
      spent = true;
      return [];
    }
  };
}
