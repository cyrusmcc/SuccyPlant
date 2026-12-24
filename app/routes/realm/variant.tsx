// DESIGN.md §5.2: a variant page leads with identification, grades and lineage.
import { linkedText } from "~/catalogue/links.server";
import { pageFoot } from "~/explore/explore.server";
import { variantRecipe } from "~/genes/queries.server";
import { Recipe } from "~/genes/ui/Recipe";
import { variantPath } from "~/catalogue/paths";
import { variantPage } from "~/catalogue/queries.server";
import { variantShelves } from "~/catalogue/relations.server";
import { LinkedText } from "~/catalogue/ui/LinkedText";
import { Heart } from "~/lists/ui/Heart";
import { PageFoot } from "~/catalogue/ui/PageFoot";
import { SeeAlso } from "~/catalogue/ui/Shelf";
import { Infobox } from "~/catalogue/ui/Infobox";
import { MorePhotos } from "~/catalogue/ui/Photo";
import { Names } from "~/catalogue/ui/Names";
import { CareSheet } from "~/care/CareSheet";
import { getDb } from "~/db/client.server";
import { notFound, realmFrom } from "~/realms/params";
import { PhotoSlot } from "~/ui/PhotoSlot";
import { TextLink } from "~/ui/TextLink";
import { Box } from "~/ui/Box";
import { described } from "~/ui/titled";
import { Breadcrumb } from "~/realms/ui/Breadcrumb";
import type { Route } from "./+types/variant";

export async function loader({ request, params }: Route.LoaderArgs) {
  const realm = realmFrom(params);
  const db = getDb();
  const page = await variantPage(db, realm.slug, params.species, params.variant);
  if (!page) notFound();
  const path = variantPath(realm.slug, page.taxon.slug, page.variant.slug);
  return {
    realm,
    ...page,
    path,
    identification: await linkedText(db, realm.slug, page.variant.identification, path),
    shelves: await variantShelves(db, page.taxon, page.variant),
    recipe: await variantRecipe(db, page.variant.id),
    foot: await pageFoot(db, path, request),
  };
}

export const meta: Route.MetaFunction = ({ loaderData: data }) => described({
    title: [data.variant.name, data.realm.name],
    description: data.variant.identification || `${data.variant.name}, a ${data.variant.kind} of ${data.taxon.scientificName}: how to tell it, its family tree and its care.`,
    image: data.photos[0]?.url,
  });

export default function Variant({ loaderData }: Route.ComponentProps) {
  const { realm, taxon, group, names, variant, photos, variantNames, parents, children, grades, layers } = loaderData;
  const { identification, shelves, recipe, path, foot } = loaderData;
  const speciesHasOwnCare = Object.keys(taxon.care).length > 0;
  const speciesName = names[0] ?? taxon.scientificName;
  const speciesTo = `/${realm.slug}/${taxon.slug}`;
  const inheritsFrom =
    group && !speciesHasOwnCare
      ? { name: group.name, to: `/${realm.slug}/care/${group.slug}` }
      : { name: speciesName, to: speciesTo };
  const lineTo = (slug: string) => `${speciesTo}/${slug}`;

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <Breadcrumb realm={realm} above={[{ name: speciesName, to: speciesTo }]} />
      <div className="grid gap-x-8 gap-y-5 md:grid-cols-[1fr_20rem] md:grid-rows-[auto_1fr]">
        <div>
          <Names names={[variant.name, ...variantNames]} scientificName={taxon.scientificName} />
          <Heart path={path} state={foot.favourite} />
          {recipe.length > 0 ? (
            <p className="mt-3">
              <span className="text-muted">made of </span>
              <Recipe realm={realm.slug} taxonSlug={taxon.slug} parts={recipe} />
            </p>
          ) : null}
          {variant.identification ? (
            <Box title="how to tell" className="mt-6">
              <p className="max-w-2xl">
                <LinkedText segments={identification} />
              </p>
            </Box>
          ) : null}
        </div>
        <Infobox
          title={variant.name}
          photo={photos[0]}
          alt={variant.name}
          facts={[
            { name: "what it is", value: `a ${variant.kind}` },
            { name: "species", value: <TextLink to={speciesTo}>{speciesName}</TextLink> },
          ]}
        />
        <div className="min-w-0">
          <CareSheet fields={realm.careFields} layers={layers} level="variant" inheritsFrom={inheritsFrom} />
        </div>
      </div>
      <MorePhotos photos={photos.slice(1)} alt={variant.name} />

      {grades.length > 0 ? (
        <Box title="grades" className="mt-5">
          <ol className="grid gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {grades.map((g) => (
              <li key={g.id}>
                <PhotoSlot label="no photo yet" />
                <p className="mt-2 font-medium">{g.name}</p>
                <p className="text-sm text-muted">{g.description}</p>
              </li>
            ))}
          </ol>
        </Box>
      ) : null}

      {parents.length + children.length > 0 ? (
        <Box title="family tree" className="mt-5">
          <dl className="grid max-w-2xl gap-2 sm:grid-cols-[8rem_1fr]">
            {parents.length > 0 ? (
              <>
                <dt className="text-muted">bred from</dt>
                <dd>
                  {parents.map((p, i) => (
                    <span key={p.slug}>
                      {i > 0 ? ", " : null}
                      <TextLink to={lineTo(p.slug)}>{p.name}</TextLink>
                    </span>
                  ))}
                </dd>
              </>
            ) : null}
            {children.length > 0 ? (
              <>
                <dt className="text-muted">led to</dt>
                <dd>
                  {children.map((c, i) => (
                    <span key={c.slug}>
                      {i > 0 ? ", " : null}
                      <TextLink to={lineTo(c.slug)}>{c.name}</TextLink>
                    </span>
                  ))}
                </dd>
              </>
            ) : null}
          </dl>
        </Box>
      ) : null}

      <SeeAlso shelves={shelves} />
      <PageFoot realm={realm.slug} path={path} foot={foot} />
    </main>
  );
}
