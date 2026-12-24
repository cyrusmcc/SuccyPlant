// DESIGN.md §11: the newest pages in the realm.
import { newest } from "~/catalogue/indexes.server";
import { EntryList } from "~/catalogue/ui/EntryList";
import { getDb } from "~/db/client.server";
import { realmFrom } from "~/realms/params";
import { titled } from "~/ui/titled";
import { Breadcrumb } from "~/realms/ui/Breadcrumb";
import type { Route } from "./+types/newest";

export async function loader({ params }: Route.LoaderArgs) {
  const realm = realmFrom(params);
  return { realm, entries: await newest(getDb(), realm.slug) };
}

export const meta: Route.MetaFunction = ({ loaderData: data }) => titled("newest", data.realm.name);

export default function Newest({ loaderData }: Route.ComponentProps) {
  const { realm, entries } = loaderData;
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <Breadcrumb realm={realm} />
      <h1>newest in {realm.name}</h1>
      <EntryList entries={entries} />
    </main>
  );
}
