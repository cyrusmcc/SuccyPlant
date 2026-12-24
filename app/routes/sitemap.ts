import { getDb } from "~/db/client.server";
import { requireEnv } from "~/env.server";
import { sitemapPaths, sitemapXml } from "~/site/sitemap.server";

export async function loader() {
  const xml = sitemapXml(requireEnv("BETTER_AUTH_URL"), await sitemapPaths(getDb()));
  return new Response(xml, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" } });
}
