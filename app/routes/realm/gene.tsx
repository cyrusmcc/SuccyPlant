// DESIGN.md §5.5 and §5.6: a gene's page, how it passes on and every variant built on it.
import { genePath, taxonPath, variantPath } from "~/catalogue/paths";
import { Heart } from "~/lists/ui/Heart";
import { PageFoot } from "~/catalogue/ui/PageFoot";
import { Cover, Photo } from "~/catalogue/ui/Photo";
import { getDb } from "~/db/client.server";
import { pageFoot } from "~/explore/explore.server";
import { genePage } from "~/genes/queries.server";
import { inheritanceExplained } from "~/genes/recipe";
import { Recipe } from "~/genes/ui/Recipe";
import { notFound, realmFrom } from "~/realms/params";
import { TextLink } from "~/ui/TextLink";
import type { Route } from "./+types/gene";

export async function loader({ request, params }: Route.LoaderArgs) {
  const realm = realmFrom(params);
  const db = getDb();
  const page = await genePage(db, realm.slug, params.species, params.gene);
  if (!page) notFound();
  const path = genePath(realm.slug, page.taxon.slug, page.gene.slug);
  return { realm, ...page, path, foot: await pageFoot(db, path, request) };
}

export const meta: Route.MetaFunction = ({ loaderData: data }) => [{ title: `${data.gene.name} · ${data.realm.brand}` }];

export default function Gene({ loaderData }: Route.ComponentProps) {
  const { realm, gene, taxon, speciesName, built, pairedWith, path, foot } = loaderData;
  const shown = built.find((v) => v.cover);
  const explained = inheritanceExplained[gene.inheritance];
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <nav aria-label="breadcrumb" className="text-sm text-muted">
        <TextLink to={`/${realm.slug}`}>{realm.brand}</TextLink>
        {" / "}
        <TextLink to={taxonPath(realm.slug, taxon.slug)}>{speciesName}</TextLink>
        {" / "}
        <TextLink to={`/${realm.slug}/genes`}>genes</TextLink>
      </nav>
      <div className="mt-4 grid gap-8 md:grid-cols-[1fr_20rem]">
        <div>
          <p className="font-mono text-xs text-muted">a gene in {speciesName}</p>
          <h1 className="font-hand text-7xl leading-none">{gene.name}</h1>
          <Heart path={path} state={foot.favourite} />
          <p className="mt-3 max-w-2xl">{gene.look}</p>
          <dl className="mt-6 grid max-w-2xl gap-x-6 gap-y-2 sm:grid-cols-[9rem_1fr]">
            <dt className="text-muted">inherited</dt>
            <dd>
              {gene.inheritance}: {explained.shows}
            </dd>
            {gene.inheritance === "polygenic" ? null : (
              <>
                <dt className="text-muted">one copy</dt>
                <dd>{explained.oneCopy}</dd>
              </>
            )}
            {gene.superForm ? (
              <>
                <dt className="text-muted">two copies</dt>
                <dd>{gene.superForm}</dd>
              </>
            ) : null}
            <dt className="text-muted">known problems</dt>
            <dd>
              {gene.health ? (
                <>
                  {gene.health} <span className="text-sm text-muted">({gene.healthSource})</span>
                </>
              ) : (
                "none recorded here yet"
              )}
            </dd>
          </dl>
        </div>
        <Photo photo={shown?.cover} alt={shown?.name ?? gene.name} />
      </div>

      {built.length > 0 ? (
        <section aria-labelledby="built" className="mt-10">
          <h2 id="built" className="font-hand text-4xl">
            built on {gene.name}
          </h2>
          <ul className="mt-3 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {built.map((v) => (
              <li key={v.slug}>
                <Cover photo={v.cover} />
                <TextLink to={variantPath(realm.slug, taxon.slug, v.slug)} className="mt-2 block font-medium">
                  {v.name}
                </TextLink>
                <p className="text-sm text-muted">
                  <Recipe realm={realm.slug} taxonSlug={taxon.slug} parts={v.recipe} />
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {pairedWith.length > 0 ? (
        <section aria-labelledby="paired" className="mt-10">
          <h2 id="paired" className="font-hand text-4xl">
            often paired with
          </h2>
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            {pairedWith.map((g) => (
              <TextLink key={g.slug} to={genePath(realm.slug, taxon.slug, g.slug)}>
                {g.name}
              </TextLink>
            ))}
          </p>
        </section>
      ) : null}

      <PageFoot realm={realm.slug} path={path} foot={foot} />
    </main>
  );
}
