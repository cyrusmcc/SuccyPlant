// DESIGN.md §12: a list's own page. Shared lists are open to anyone; a private one only to its keeper.
import { currentKeeper } from "~/auth/auth.server";
import { getDb } from "~/db/client.server";
import { listPage } from "~/lists/queries.server";
import { notFound } from "~/realms/params";
import { TextLink } from "~/ui/TextLink";
import type { Route } from "./+types/list";

export async function loader({ request, params }: Route.LoaderArgs) {
  const keeper = await currentKeeper(request);
  const page = await listPage(getDb(), params.id, keeper?.id ?? null);
  if (!page) notFound();
  return page;
}

export const meta: Route.MetaFunction = ({ loaderData: data }) => [{ title: `${data.list.name} · succy` }];

export default function List({ loaderData }: Route.ComponentProps) {
  const { list, keeper, mine, items } = loaderData;
  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <p className="font-mono text-xs text-muted">a list by {keeper}</p>
      <h1 className="font-hand text-6xl leading-none">{list.name}</h1>
      {mine ? (
        <p className="mt-2 text-sm text-muted">
          {list.shared ? "shared: anyone with the link can see it." : "private: only you can see it."}{" "}
          <TextLink to="/my/lists">change it</TextLink>
        </p>
      ) : null}
      {items.length === 0 ? <p className="mt-6 text-muted">nothing in this list yet.</p> : null}
      <ul className="mt-6 space-y-2">
        {items.map((i) => (
          <li key={i.path}>
            <TextLink to={i.path}>{i.title}</TextLink>
          </li>
        ))}
      </ul>
    </main>
  );
}
