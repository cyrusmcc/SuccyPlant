// DESIGN.md §11: every gene in the realm, by species.
import { genePath, taxonPath } from "~/catalogue/paths";
import { getDb } from "~/db/client.server";
import { realmGenes } from "~/genes/queries.server";
import { realmFrom } from "~/realms/params";
import { TextLink } from "~/ui/TextLink";
import type { Route } from "./+types/genes";

export async function loader({ params }: Route.LoaderArgs) {
  const realm = realmFrom(params);
  return { realm, species: await realmGenes(getDb(), realm.slug) };
}

export const meta: Route.MetaFunction = ({ loaderData: data }) => [{ title: `genes · ${data.realm.brand}` }];

export default function Genes({ loaderData }: Route.ComponentProps) {
  const { realm, species } = loaderData;
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <nav aria-label="breadcrumb" className="text-sm text-muted">
        <TextLink to={`/${realm.slug}`}>{realm.brand}</TextLink>
      </nav>
      <h1 className="mt-4 font-hand text-6xl leading-none">every gene in {realm.name}</h1>
      {species.length === 0 ? <p className="mt-4 text-muted">no genes written up here yet.</p> : null}
      {species.map((s) => (
        <section key={s.taxonSlug} aria-label={s.name} className="mt-8">
          <h2 className="font-hand text-4xl">
            <TextLink to={taxonPath(realm.slug, s.taxonSlug)} className="no-underline">
              {s.name}
            </TextLink>
          </h2>
          <p className="text-sm italic text-muted">{s.scientificName}</p>
          <ul className="mt-2 grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
            {s.genes.map((g) => (
              <li key={g.slug}>
                <TextLink to={genePath(realm.slug, s.taxonSlug, g.slug)}>{g.name}</TextLink>{" "}
                <span className="text-sm text-muted">{g.inheritance}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
