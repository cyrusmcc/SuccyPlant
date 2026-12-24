// DESIGN.md §11: every gene in the realm, by species.
import { genePath, taxonPath } from "~/catalogue/paths";
import { getDb } from "~/db/client.server";
import { realmGenes } from "~/genes/queries.server";
import { realmFrom } from "~/realms/params";
import { TextLink } from "~/ui/TextLink";
import { titled } from "~/ui/titled";
import { Breadcrumb } from "~/realms/ui/Breadcrumb";
import { Box } from "~/ui/Box";
import type { Route } from "./+types/genes";

export async function loader({ params }: Route.LoaderArgs) {
  const realm = realmFrom(params);
  return { realm, species: await realmGenes(getDb(), realm.slug) };
}

export const meta: Route.MetaFunction = ({ loaderData: data }) => titled("genes", data.realm.name);

export default function Genes({ loaderData }: Route.ComponentProps) {
  const { realm, species } = loaderData;
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <Breadcrumb realm={realm} />
      <h1>every gene in {realm.name}</h1>
      {species.length === 0 ? <p className="mt-4 text-muted">no genes written up here yet.</p> : null}
      {species.map((s) => (
        <Box key={s.taxonSlug} title={<TextLink to={taxonPath(realm.slug, s.taxonSlug)}>{s.name}</TextLink>} className="mt-5">
          <p className="text-sm italic text-muted">{s.scientificName}</p>
          <ul className="mt-2 grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
            {s.genes.map((g) => (
              <li key={g.slug}>
                <TextLink to={genePath(realm.slug, s.taxonSlug, g.slug)}>{g.name}</TextLink>{" "}
                <span className="text-sm text-muted">{g.inheritance}</span>
              </li>
            ))}
          </ul>
        </Box>
      ))}
    </main>
  );
}
