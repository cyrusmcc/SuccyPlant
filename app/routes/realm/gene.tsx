// DESIGN.md §5.5 and §5.6: a gene's page, how it passes on and every variant built on it.
import { genePath, taxonPath, variantPath } from "~/catalogue/paths";
import { Heart } from "~/lists/ui/Heart";
import { PageFoot } from "~/catalogue/ui/PageFoot";
import { Infobox } from "~/catalogue/ui/Infobox";
import { Cover } from "~/catalogue/ui/Photo";
import { getDb } from "~/db/client.server";
import { pageFoot } from "~/explore/explore.server";
import { genePage } from "~/genes/queries.server";
import { inheritanceExplained } from "~/genes/recipe";
import { Recipe } from "~/genes/ui/Recipe";
import { notFound, realmFrom } from "~/realms/params";
import { TextLink } from "~/ui/TextLink";
import { Box } from "~/ui/Box";
import { described } from "~/ui/titled";
import { Breadcrumb } from "~/realms/ui/Breadcrumb";
import type { Route } from "./+types/gene";

export async function loader({ request, params }: Route.LoaderArgs) {
  const realm = realmFrom(params);
  const db = getDb();
  const page = await genePage(db, realm.slug, params.species, params.gene);
  if (!page) notFound();
  const path = genePath(realm.slug, page.taxon.slug, page.gene.slug);
  return { realm, ...page, path, foot: await pageFoot(db, path, request) };
}

export const meta: Route.MetaFunction = ({ loaderData: data }) => described({
    title: [data.gene.name, data.realm.name],
    description: `${data.gene.name}, a gene in ${data.speciesName}: ${data.gene.look}`,
    image: data.built.find((v) => v.cover)?.cover?.url,
  });

export default function Gene({ loaderData }: Route.ComponentProps) {
  const { realm, gene, taxon, speciesName, built, pairedWith, path, foot } = loaderData;
  const shown = built.find((v) => v.cover);
  const explained = inheritanceExplained[gene.inheritance];
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <Breadcrumb realm={realm} above={[
          { name: speciesName, to: taxonPath(realm.slug, taxon.slug) },
          { name: "genes", to: `/${realm.slug}/genes` },
        ]}
      />
      <div className="mt-4 grid gap-8 md:grid-cols-[1fr_20rem]">
        <div>
          <p className="text-sm text-muted">a gene in {speciesName}</p>
          <h1>{gene.name}</h1>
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
        <Infobox title={gene.name} photo={shown?.cover} alt={shown?.name ?? gene.name} />
      </div>

      {built.length > 0 ? (
        <Box title={`built on ${gene.name}`} className="mt-5">
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
        </Box>
      ) : null}

      {pairedWith.length > 0 ? (
        <Box title="often paired with" className="mt-5">
          <p className="flex flex-wrap gap-x-4 gap-y-1">
            {pairedWith.map((g) => (
              <TextLink key={g.slug} to={genePath(realm.slug, taxon.slug, g.slug)}>
                {g.name}
              </TextLink>
            ))}
          </p>
        </Box>
      ) : null}

      <PageFoot realm={realm.slug} path={path} foot={foot} />
    </main>
  );
}
