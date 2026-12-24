// DESIGN.md §11: every page in the realm, a to z.
import { aToZ } from "~/catalogue/indexes.server";
import { EntryList } from "~/catalogue/ui/EntryList";
import { getDb } from "~/db/client.server";
import { realmFrom } from "~/realms/params";
import { TextLink } from "~/ui/TextLink";
import type { Route } from "./+types/a-to-z";

export async function loader({ params }: Route.LoaderArgs) {
  const realm = realmFrom(params);
  return { realm, letters: await aToZ(getDb(), realm.slug) };
}

export const meta: Route.MetaFunction = ({ loaderData: data }) => [{ title: `a to z · ${data.realm.brand}` }];

export default function AToZ({ loaderData }: Route.ComponentProps) {
  const { realm, letters } = loaderData;
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <nav aria-label="breadcrumb" className="text-sm text-muted">
        <TextLink to={`/${realm.slug}`}>{realm.brand}</TextLink>
      </nav>
      <h1 className="mt-4 font-hand text-6xl leading-none">everything in {realm.name}, a to z</h1>
      <nav aria-label="letters" className="mt-4 flex flex-wrap gap-3 font-mono text-sm">
        {letters.map((l) => (
          <a key={l.letter} href={`#letter-${l.letter}`} className="underline decoration-accent decoration-2 underline-offset-4">
            {l.letter}
          </a>
        ))}
      </nav>
      {letters.map((l) => (
        <section key={l.letter} id={`letter-${l.letter}`} aria-label={l.letter} className="mt-8">
          <h2 className="font-hand text-4xl">{l.letter}</h2>
          <EntryList entries={l.entries} />
        </section>
      ))}
    </main>
  );
}
