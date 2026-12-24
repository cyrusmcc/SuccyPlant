// DESIGN.md §11: every page that points at this one.
import { z } from "zod";
import { linksTo } from "~/catalogue/links.server";
import { getDb } from "~/db/client.server";
import { notFound } from "~/realms/params";
import { TextLink } from "~/ui/TextLink";
import type { Route } from "./+types/what-links-here";

const target = z.string().regex(/^\/[a-z0-9/-]+$/);

export async function loader({ request }: Route.LoaderArgs) {
  const parsed = target.safeParse(new URL(request.url).searchParams.get("to"));
  if (!parsed.success) notFound();
  const links = await linksTo(getDb(), parsed.data);
  if (links.length === 0) notFound();
  const byPage = new Map<string, { title: string; relations: string[] }>();
  for (const l of links) {
    const seen = byPage.get(l.fromPath) ?? { title: l.fromTitle, relations: [] };
    seen.relations.push(l.relation);
    byPage.set(l.fromPath, seen);
  }
  return { to: parsed.data, pages: [...byPage.entries()].map(([path, p]) => ({ path, ...p })) };
}

export const meta: Route.MetaFunction = () => [{ title: "what links here · succy" }];

export default function WhatLinksHere({ loaderData }: Route.ComponentProps) {
  const { to, pages } = loaderData;
  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <h1 className="font-hand text-6xl leading-none">what links here</h1>
      <p className="mt-2 text-muted">
        {pages.length === 1 ? "one page points" : `${pages.length} pages point`} at <TextLink to={to}>{to}</TextLink>.
      </p>
      <ul className="mt-6 space-y-2">
        {pages.map((p) => (
          <li key={p.path}>
            <TextLink to={p.path}>{p.title}</TextLink>
            <span className="ml-2 text-sm text-muted">{[...new Set(p.relations)].join(", ")}</span>
          </li>
        ))}
      </ul>
    </main>
  );
}
