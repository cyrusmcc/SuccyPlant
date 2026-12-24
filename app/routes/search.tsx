// DESIGN.md §2.6: search results, a box for each realm so realms stay apart (§2.3).
import { z } from "zod";
import { Cover } from "~/catalogue/ui/Photo";
import { getDb } from "~/db/client.server";
import { search } from "~/search/search.server";
import { Box } from "~/ui/Box";
import { TextLink } from "~/ui/TextLink";
import { unlisted } from "~/ui/titled";
import type { Route } from "./+types/search";

const words = z.string().trim().min(1).max(80);

export async function loader({ request }: Route.LoaderArgs) {
  const parsed = words.safeParse(new URL(request.url).searchParams.get("q"));
  return parsed.success ? { q: parsed.data, found: await search(getDb(), parsed.data) } : { q: "", found: [] };
}

export const meta: Route.MetaFunction = () => unlisted("search");

export default function Search({ loaderData }: Route.ComponentProps) {
  const { q, found } = loaderData;
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1>{q ? `pages for "${q}"` : "search"}</h1>
      {q === "" ? <p className="mt-4 text-muted">type a name in the box at the top. scientific and hobby names both work.</p> : null}
      {q !== "" && found.length === 0 ? (
        <p className="mt-4">
          nothing here goes by that name yet. try a shorter piece of it, or <TextLink to="/random">open a random page</TextLink>.
        </p>
      ) : null}
      {found.map(({ realm, shelves, hits }) => (
        <div key={realm.slug} data-realm={realm.slug}>
          <Box title={realm.name} className="mt-5">
            {shelves.map((s) => (
              <p key={s.to} className="mb-4">
                the whole shelf: <TextLink to={s.to}>{s.name}</TextLink>
              </p>
            ))}
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {hits.map((h) => (
                <li key={h.path}>
                  <Cover photo={h.cover} />
                  <TextLink to={h.path} className="mt-2 inline-block font-medium">
                    {h.title}
                  </TextLink>
                  {h.sub ? <span className="block text-sm text-muted">{h.sub}</span> : null}
                </li>
              ))}
            </ul>
          </Box>
        </div>
      ))}
    </main>
  );
}
