// DESIGN.md §14: every page a search engine should know about.
import type { Db } from "~/db/client.server";
import { asc } from "drizzle-orm";
import { pageLinks } from "~/catalogue/schema";
import { realms } from "~/realms/realms";

const fixed = ["/", "/about", "/privacy", ...realms.flatMap((r) => [`/${r.slug}`, `/${r.slug}/a-to-z`])];

export async function sitemapPaths(db: Db): Promise<string[]> {
  const rows = await db.selectDistinct({ path: pageLinks.fromPath }).from(pageLinks).orderBy(asc(pageLinks.fromPath));
  return [...fixed, ...rows.map((r) => r.path)];
}

/** Paths are slugs, so nothing in them needs escaping. */
export function sitemapXml(origin: string, paths: readonly string[]): string {
  const urls = paths.map((p) => `<url><loc>${new URL(p, origin).href}</loc></url>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
