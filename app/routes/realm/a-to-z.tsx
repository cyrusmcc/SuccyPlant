// DESIGN.md §11: every page in the realm, a to z.
import { aToZ } from "~/catalogue/indexes.server";
import { EntryList } from "~/catalogue/ui/EntryList";
import { getDb } from "~/db/client.server";
import { realmFrom } from "~/realms/params";
import { titled } from "~/ui/titled";
import { Breadcrumb } from "~/realms/ui/Breadcrumb";
import { Box } from "~/ui/Box";
import type { Route } from "./+types/a-to-z";

export async function loader({ params }: Route.LoaderArgs) {
  const realm = realmFrom(params);
  return { realm, letters: await aToZ(getDb(), realm.slug) };
}

export const meta: Route.MetaFunction = ({ loaderData: data }) => titled("a to z", data.realm.name);

export default function AToZ({ loaderData }: Route.ComponentProps) {
  const { realm, letters } = loaderData;
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <Breadcrumb realm={realm} />
      <h1>everything in {realm.name}, a to z</h1>
      <nav aria-label="letters" className="mt-4 flex flex-wrap gap-3">
        {letters.map((l) => (
          <a key={l.letter} href={`#letter-${l.letter}`} className="text-link underline underline-offset-2">
            {l.letter}
          </a>
        ))}
      </nav>
      {letters.map((l) => (
        <Box key={l.letter} title={l.letter} id={`letter-${l.letter}`} className="mt-5">
          <EntryList entries={l.entries} />
        </Box>
      ))}
    </main>
  );
}
