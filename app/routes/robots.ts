import { requireEnv } from "~/env.server";

const closed = ["/account", "/api/", "/favourite", "/my/", "/random", "/search", "/what-links-here", "/*/random"];

export function loader() {
  const lines = ["User-agent: *", ...closed.map((p) => `Disallow: ${p}`), "", `Sitemap: ${new URL("/sitemap.xml", requireEnv("BETTER_AUTH_URL")).href}`, ""];
  return new Response(lines.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
