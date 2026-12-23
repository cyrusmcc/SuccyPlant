// DESIGN.md §5 and §5.4: a species or genus page, ending in see also (§11).
import { linkedText } from "~/catalogue/links.server";
import { pageFoot } from "~/explore/explore.server";
import { speciesGenes } from "~/genes/queries.server";
import { genePath, taxonPath } from "~/catalogue/paths";
import { taxonPage, tankmateGuide } from "~/catalogue/queries.server";
import { speciesShelves } from "~/catalogue/relations.server";
import { Names } from "~/catalogue/ui/Names";
import { Heart } from "~/lists/ui/Heart";
import { Cover, MorePhotos, Photo } from "~/catalogue/ui/Photo";
import { PageFoot } from "~/catalogue/ui/PageFoot";
import { SeeAlso } from "~/catalogue/ui/Shelf";
import { Summary } from "~/catalogue/ui/Summary";
import { TankmateList } from "~/catalogue/ui/TankmateList";
import { CareSheet } from "~/care/CareSheet";
import { getDb } from "~/db/client.server";
import { notFound, realmFrom } from "~/realms/params";
import { TextLink } from "~/ui/TextLink";
import type { Route } from "./+types/taxon";

export async function loader({ request, params }: Route.LoaderArgs) {
  const realm = realmFrom(params);
  const db = getDb();
  const page = await taxonPage(db, realm.slug, params.species);
  if (!page) notFound();
  const path = taxonPath(realm.slug, page.taxon.slug);
  const tankmates = (await tankmateGuide(db, realm.slug))
    .filter((r) => r.subject.slug === page.taxon.slug && r.subject.realm === realm.slug)
    .map((r) => ({
      key: `${r.companion.realm}/${r.companion.slug}`,
      name: r.companionNames[0] ?? r.companion.name,
      to: taxonPath(r.companion.realm, r.companion.slug),
      verdict: r.verdict,
      note: r.note,
    }));
  return {
    realm,
    ...page,
    path,
    tankmates,
    summary: await linkedText(db, realm.slug, page.taxon.summary, path),
    shelves: await speciesShelves(db, page.taxon),
    genes: await speciesGenes(db, page.taxon.id),
    foot: await pageFoot(db, path, request),
  };
}

export const meta: Route.MetaFunction = ({ loaderData: data }) => [
  { title: `${data.names[0] ?? data.taxon.scientificName} · ${data.realm.brand}` },
];

export default function Taxon({ loaderData }: Route.ComponentProps) {
  const { realm, taxon, photos, group, parent, children, names, variants, layers, tankmates, summary, shelves, genes, path, foot } =
    loaderData;
  const title = names[0] ?? taxon.scientificName;
  const kinds = [...new Set(variants.map((v) => v.kind))];
  const hasCare = group !== undefined || Object.keys(taxon.care).length > 0;
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <nav aria-label="breadcrumb" className="text-sm text-muted">
        <TextLink to={`/${realm.slug}`}>{realm.brand}</TextLink>
        {parent ? (
          <>
            {" / "}
            <TextLink to={taxonPath(realm.slug, parent.slug)}>{parent.scientificName}</TextLink>
          </>
        ) : null}
      </nav>
      <div className="mt-4 grid gap-8 md:grid-cols-[1fr_20rem]">
        <div>
          <Names names={names} scientificName={taxon.scientificName} />
          <Heart path={path} state={foot.favourite} />
          <p className="text-sm text-muted">
            {taxon.rank}
            {parent ? (
              <>
                {" in the genus "}
                <TextLink to={taxonPath(realm.slug, parent.slug)} className="italic">
                  {parent.scientificName}
                </TextLink>
              </>
            ) : null}
          </p>
          {taxon.synonyms.length > 0 ? (
            <p className="mt-1 text-sm text-muted">
              also published as <span className="italic">{taxon.synonyms.join(", ")}</span>
            </p>
          ) : null}
          <Summary segments={summary} source={taxon.summarySource} />
          {taxon.rank === "species" && !hasCare ? <p className="mt-4 text-muted">no care written for this one yet.</p> : null}
        </div>
        <Photo photo={photos[0]} alt={title} />
      </div>

      <MorePhotos photos={photos.slice(1)} alt={title} />

      {children.length > 0 ? (
        <section aria-labelledby="in-genus" className="mt-10">
          <h2 id="in-genus" className="font-hand text-4xl">
            in this {taxon.rank}
          </h2>
          <ul className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {children.map((c) => (
              <li key={c.id}>
                <Cover photo={c.cover} />
                <TextLink to={taxonPath(realm.slug, c.slug)} className="mt-2 block">
                  {c.names[0] ?? c.scientificName}
                </TextLink>
                {c.names.length > 0 ? <span className="text-sm italic text-muted">{c.scientificName}</span> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {hasCare ? (
        <div className="mt-10 max-w-3xl">
          <CareSheet
            fields={realm.careFields}
            layers={layers}
            level="species"
            {...(group ? { inheritsFrom: { name: group.name, to: `/${realm.slug}/care/${group.slug}` } } : {})}
          />
        </div>
      ) : null}

      {kinds.map((kind) => (
        <section key={kind} aria-label={`${kind}s`} className="mt-10">
          <h2 className="font-hand text-4xl">{kind}s</h2>
          <ul className="mt-3 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {variants
              .filter((v) => v.kind === kind)
              .map((v) => (
                <li key={v.id}>
                  <Cover photo={v.cover} />
                  <TextLink to={`${path}/${v.slug}`} className="mt-2 block">
                    {v.name}
                  </TextLink>
                </li>
              ))}
          </ul>
        </section>
      ))}

      {genes.length > 0 ? (
        <section aria-labelledby="genes" className="mt-10">
          <h2 id="genes" className="font-hand text-4xl">
            genes
          </h2>
          <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
            {genes.map((g) => (
              <li key={g.id}>
                <TextLink to={genePath(realm.slug, taxon.slug, g.slug)}>{g.name}</TextLink>{" "}
                <span className="text-sm text-muted">{g.inheritance}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {tankmates.length > 0 ? (
        <section aria-labelledby="mates" className="mt-10">
          <h2 id="mates" className="font-hand text-4xl">
            tankmates
          </h2>
          <div className="mt-3">
            <TankmateList entries={tankmates} />
          </div>
        </section>
      ) : null}

      <SeeAlso shelves={shelves} />
      <PageFoot realm={realm.slug} path={path} foot={foot} />
    </main>
  );
}
