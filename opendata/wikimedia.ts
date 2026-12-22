// DESIGN.md §13: a short intro from Wikipedia (CC BY-SA) and a first photo from Commons, credited per photo.
import { z } from "zod";
import type { Photo } from "~/catalogue/schema";
import type { FetchJson } from "./fetch";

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
const imageInfo = z.object({
  query: z.object({
    pages: z.record(
      z.string(),
      z.object({
        imageinfo: z
          .array(
            z.object({
              thumburl: z.string(),
              descriptionurl: z.string(),
              extmetadata: z.object({ Artist: meta, LicenseShortName: meta }),
            }),
          )
          .optional(),
      }),
    ),
  }),
});

/** Commons credits are HTML; a credit line on succy is plain text. */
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

/** A photo with its credit, or undefined when Commons can't say who made it or under what licence. */
export async function photo(get: FetchJson, file: string): Promise<Photo | undefined> {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=800&titles=${encodeURIComponent(`File:${file}`)}`;
  const info = Object.values(imageInfo.parse(await get(url)).query.pages)[0]?.imageinfo?.[0];
  const credit = info?.extmetadata.Artist ? plainText(info.extmetadata.Artist.value) : "";
  const licence = info?.extmetadata.LicenseShortName ? plainText(info.extmetadata.LicenseShortName.value).toLowerCase() : "";
  if (!info || credit === "" || licence === "") return undefined;
  return { url: info.thumburl, page: info.descriptionurl, credit, licence };
}
