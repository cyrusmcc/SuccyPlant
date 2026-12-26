// DESIGN.md §11: every page in the realm, a to z, a letter at a time.
import { aToZ } from "~/catalogue/indexes.server";
import { EntryList } from "~/catalogue/ui/EntryList";
import { getDb } from "~/db/client.server";
import { notFound, realmFrom } from "~/realms/params";
import { titled } from "~/ui/titled";
import { Breadcrumb } from "~/realms/ui/Breadcrumb";
import { Box } from "~/ui/Box";
import { TextLink } from "~/ui/TextLink";
import type { Route } from "./+types/a-to-z";

export async function loader({ params }: Route.LoaderArgs) {
  const realm = realmFrom(params);
  const letters = await aToZ(getDb(), realm.slug);
  const shown = params.letter === undefined ? letters[0] : letters.find((l) => l.letter === params.letter);
  if (!shown && params.letter !== undefined) notFound();
  return { realm, shown, letters: letters.map((l) => ({ letter: l.letter, size: l.entries.length })) };
}

export const meta: Route.MetaFunction = ({ loaderData: data, params }) =>
  titled(params.letter === undefined ? "a to z" : `a to z, ${params.letter}`, data.realm.name);

export default function AToZ({ loaderData }: Route.ComponentProps) {
  const { realm, letters, shown } = loaderData;
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <Breadcrumb realm={realm} />
      <h1>everything in {realm.name}, a to z</h1>
      <nav aria-label="letters" className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
        {letters.map((l) => (
          <span key={l.letter}>
            <TextLink
              to={`/${realm.slug}/a-to-z/${l.letter}`}
              aria-current={l.letter === shown?.letter ? "page" : undefined}
              className="aria-[current=page]:font-bold"
            >
              {l.letter}
            </TextLink>{" "}
            <span className="text-sm text-muted">{l.size}</span>
          </span>
        ))}
      </nav>
      {shown ? (
        <Box title={shown.letter} className="mt-5">
          <EntryList entries={shown.entries} />
        </Box>
      ) : null}
    </main>
  );
}
