// DESIGN.md §13: a short intro from Wikipedia (CC BY-SA) and photos from Commons, credited per photo.
import { z } from "zod";
import type { Photo } from "~/catalogue/schema";
import type { FetchJson } from "./fetch";
import { isOpen } from "./licence";

export const WIKIPEDIA_SOURCE = "wikipedia, cc by-sa 4.0";

const summary = z.object({ type: z.string(), extract: z.string() });

/** The article's lead, or undefined for a disambiguation page or an empty one. */
export async function intro(get: FetchJson, title: string): Promise<string | undefined> {
  const raw = await get(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`);
  if (raw === undefined) return undefined;
  const s = summary.parse(raw);
  return s.type === "standard" && s.extract.trim() !== "" ? s.extract.trim() : undefined;
}

const meta = z.object({ value: z.string() }).optional();
const filePage = z.object({
  title: z.string(),
  imageinfo: z
    .array(
      z.object({
        mime: z.string(),
        thumburl: z.string().optional(),
        descriptionurl: z.string(),
        extmetadata: z.object({ Artist: meta, LicenseShortName: meta }),
      }),
    )
    .optional(),
});
const filePages = z.object({ query: z.object({ pages: z.record(z.string(), filePage) }).optional() });

/** Commons credits are HTML; a credit line on nichepedia is plain text. */
export function plainText(html: string): string {
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

const API = "https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo";
// 500 is one of the widths Commons keeps ready; it slows down requests for any other.
const FILE_FIELDS = "iiprop=url|extmetadata|mime&iiurlwidth=500";

/** A species' category also holds maps, plates and museum trays; a page wants the living thing. */
const NOT_A_LIVE_PHOTO = /\b(maps?|range|distribution|drawings?|illustrations?|plates?|engravings?|specimens?|holotype|paratype|syntype|skeletons?|skulls?|stamps?|herbarium|diagrams?|logo)\b/i;

function credited(page: z.infer<typeof filePage>): Photo | undefined {
  const info = page.imageinfo?.[0];
  const credit = plainText(info?.extmetadata.Artist?.value ?? "");
  const licence = plainText(info?.extmetadata.LicenseShortName?.value ?? "").toLowerCase();
  if (!info?.thumburl || credit === "" || !isOpen(licence)) return undefined;
  return { url: info.thumburl, page: info.descriptionurl, credit, licence, source: "wikimedia commons" };
}

/** One named file, or undefined when Commons can't say who made it or its licence isn't an open one. */
export async function photo(get: FetchJson, file: string): Promise<Photo | undefined> {
  const pages = filePages.parse(await get(`${API}&${FILE_FIELDS}&titles=${encodeURIComponent(`File:${file}`)}`)).query?.pages ?? {};
  const [page] = Object.values(pages);
  return page && credited(page);
}

async function search(get: FetchJson, generator: string): Promise<Photo[]> {
  return Object.values(filePages.parse(await get(`${API}&${generator}&${FILE_FIELDS}`)).query?.pages ?? {})
    .filter((p) => p.imageinfo?.[0]?.mime === "image/jpeg" && !NOT_A_LIVE_PHOTO.test(p.title.replace(/_/g, " ")))
    .sort((a, b) => a.title.localeCompare(b.title))
    .flatMap((p) => credited(p) ?? []);
}

/** The openly licensed photographs in a species' Commons category. */
export const categoryPhotos = (get: FetchJson, category: string) =>
  search(get, `generator=categorymembers&gcmtype=file&gcmlimit=50&gcmtitle=${encodeURIComponent(`Category:${category}`)}`);

/** Photographs with the whole name in their title, for species Commons hasn't sorted into a category. */
export const titledPhotos = (get: FetchJson, name: string) =>
  search(get, `generator=search&gsrnamespace=6&gsrlimit=20&gsrsearch=${encodeURIComponent(`intitle:"${name}"`)}`);
