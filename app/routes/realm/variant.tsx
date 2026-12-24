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
import { MorePhotos, Photo } from "~/catalogue/ui/Photo";
import { Names } from "~/catalogue/ui/Names";
import { CareSheet } from "~/care/CareSheet";
import { getDb } from "~/db/client.server";
import { notFound, realmFrom } from "~/realms/params";
import { PhotoSlot } from "~/ui/PhotoSlot";
import { TextLink } from "~/ui/TextLink";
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

export const meta: Route.MetaFunction = ({ loaderData: data }) => [
  { title: `${data.variant.name} · ${data.realm.brand}` },
];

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
      <nav aria-label="breadcrumb" className="text-sm text-muted">
        <TextLink to={`/${realm.slug}`}>{realm.brand}</TextLink>
        {" / "}
        <TextLink to={speciesTo}>{speciesName}</TextLink>
      </nav>
      <div className="mt-4 grid gap-8 md:grid-cols-[1fr_20rem]">
        <div>
          <Names names={[variant.name, ...variantNames]} scientificName={taxon.scientificName} />
          <p className="text-sm text-muted">a {variant.kind} of {speciesName}</p>
          <Heart path={path} state={foot.favourite} />
          {recipe.length > 0 ? (
            <p className="mt-3">
              <span className="text-muted">made of </span>
              <Recipe realm={realm.slug} taxonSlug={taxon.slug} parts={recipe} />
            </p>
          ) : null}
          {variant.identification ? (
            <section aria-labelledby="id-heading" className="mt-6">
              <h2 id="id-heading" className="font-hand text-4xl">
                how to tell
              </h2>
              <p className="mt-1 max-w-2xl">
                <LinkedText segments={identification} />
              </p>
            </section>
          ) : null}
        </div>
        <Photo photo={photos[0]} alt={variant.name} />
      </div>
      <MorePhotos photos={photos.slice(1)} alt={variant.name} />

      {grades.length > 0 ? (
        <section aria-labelledby="grades" className="mt-10">
          <h2 id="grades" className="font-hand text-4xl">
            grades
          </h2>
          <ol className="mt-3 grid gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {grades.map((g) => (
              <li key={g.id}>
                <PhotoSlot label="no photo yet" />
                <p className="mt-2 font-medium">{g.name}</p>
                <p className="text-sm text-muted">{g.description}</p>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {parents.length + children.length > 0 ? (
        <section aria-labelledby="family" className="mt-10">
          <h2 id="family" className="font-hand text-4xl">
            family tree
          </h2>
          <dl className="mt-3 grid max-w-2xl gap-2 sm:grid-cols-[8rem_1fr]">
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
        </section>
      ) : null}

      <div className="mt-10 max-w-3xl">
        <CareSheet fields={realm.careFields} layers={layers} level="variant" inheritsFrom={inheritsFrom} />
      </div>
      <SeeAlso shelves={shelves} />
      <PageFoot realm={realm.slug} path={path} foot={foot} />
    </main>
  );
}
