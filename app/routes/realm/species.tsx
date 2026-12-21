// DESIGN.md §5: a species page.
import { speciesPage, tankmateGuide } from "~/catalogue/queries.server";
import { Names } from "~/catalogue/ui/Names";
import { Summary } from "~/catalogue/ui/Summary";
import { TankmateList } from "~/catalogue/ui/TankmateList";
import { CareSheet } from "~/care/CareSheet";
import { getDb } from "~/db/client.server";
import { notFound, realmFrom } from "~/realms/params";
import { PhotoSlot } from "~/ui/PhotoSlot";
import { TextLink } from "~/ui/TextLink";
import type { Route } from "./+types/species";

export async function loader({ params }: Route.LoaderArgs) {
  const realm = realmFrom(params);
  const db = getDb();
  const page = await speciesPage(db, realm.slug, params.species);
  if (!page) notFound();
  const guide = await tankmateGuide(db, realm.slug);
  const tankmates = guide
    .filter((r) => r.subject.slug === page.taxon.slug && r.subject.realm === realm.slug)
    .map((r) => ({
      key: `${r.companion.realm}/${r.companion.slug}`,
      name: r.companionNames[0] ?? r.companion.name,
      to: `/${r.companion.realm}/${r.companion.slug}`,
      verdict: r.verdict,
      note: r.note,
    }));
  return { realm, ...page, tankmates };
}

export const meta: Route.MetaFunction = ({ loaderData: data }) => [
  { title: `${data.names[0] ?? data.taxon.scientificName} · ${data.realm.brand}` },
];

export default function Species({ loaderData }: Route.ComponentProps) {
  const { realm, taxon, group, parent, names, variants, layers, tankmates } = loaderData;
  const kinds = [...new Set(variants.map((v) => v.kind))];
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <nav aria-label="breadcrumb" className="text-sm text-muted">
        <TextLink to={`/${realm.slug}`}>{realm.brand}</TextLink>
        {group ? (
          <>
            {" / "}
            <TextLink to={`/${realm.slug}/care/${group.slug}`}>{group.name}</TextLink>
          </>
        ) : null}
      </nav>
      <div className="mt-4 grid gap-8 md:grid-cols-[1fr_20rem]">
        <div>
          <Names names={names} scientificName={taxon.scientificName} />
          {parent ? <p className="text-sm text-muted">genus {parent.scientificName}</p> : null}
          <Summary text={taxon.summary} source={taxon.summarySource} />
        </div>
        <PhotoSlot label="no photos yet" />
      </div>

      <div className="mt-10 max-w-3xl">
        <CareSheet
          fields={realm.careFields}
          layers={layers}
          level="species"
          {...(group ? { inheritsFrom: { name: group.name, to: `/${realm.slug}/care/${group.slug}` } } : {})}
        />
      </div>

      {kinds.map((kind) => (
        <section key={kind} aria-label={`${kind}s`} className="mt-10">
          <h2 className="font-hand text-4xl">{kind}s</h2>
          <ul className="mt-3 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {variants
              .filter((v) => v.kind === kind)
              .map((v) => (
                <li key={v.id}>
                  <PhotoSlot label="no photo yet" />
                  <TextLink to={`/${realm.slug}/${taxon.slug}/${v.slug}`} className="mt-2 block">
                    {v.name}
                  </TextLink>
                </li>
              ))}
          </ul>
        </section>
      ))}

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
    </main>
  );
}
