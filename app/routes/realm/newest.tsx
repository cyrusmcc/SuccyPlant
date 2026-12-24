// DESIGN.md §11: the newest pages in the realm.
import { newest } from "~/catalogue/indexes.server";
import { EntryList } from "~/catalogue/ui/EntryList";
import { getDb } from "~/db/client.server";
import { realmFrom } from "~/realms/params";
import { TextLink } from "~/ui/TextLink";
import type { Route } from "./+types/newest";

export async function loader({ params }: Route.LoaderArgs) {
  const realm = realmFrom(params);
  return { realm, entries: await newest(getDb(), realm.slug) };
}

export const meta: Route.MetaFunction = ({ loaderData: data }) => [{ title: `newest · ${data.realm.brand}` }];

export default function Newest({ loaderData }: Route.ComponentProps) {
  const { realm, entries } = loaderData;
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <nav aria-label="breadcrumb" className="text-sm text-muted">
        <TextLink to={`/${realm.slug}`}>{realm.brand}</TextLink>
      </nav>
      <h1 className="mt-4 font-hand text-6xl leading-none">newest in {realm.name}</h1>
      <EntryList entries={entries} />
    </main>
  );
}
