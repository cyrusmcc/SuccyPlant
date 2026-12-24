// DESIGN.md §4.1: a care group is where shared care is written.
import { linkedText } from "~/catalogue/links.server";
import { pageFoot } from "~/explore/explore.server";
import { groupPath } from "~/catalogue/paths";
import { careGroupPage, tankmateGuide } from "~/catalogue/queries.server";
import { careGroupShelves } from "~/catalogue/relations.server";
import { LinkedText } from "~/catalogue/ui/LinkedText";
import { Heart } from "~/lists/ui/Heart";
import { PageFoot } from "~/catalogue/ui/PageFoot";
import { Infobox } from "~/catalogue/ui/Infobox";
import { SeeAlso } from "~/catalogue/ui/Shelf";
import { TankmateList } from "~/catalogue/ui/TankmateList";
import { CareSheet } from "~/care/CareSheet";
import { getDb } from "~/db/client.server";
import { notFound, realmFrom } from "~/realms/params";
import { TextLink } from "~/ui/TextLink";
import { Box } from "~/ui/Box";
import { described } from "~/ui/titled";
import { Breadcrumb } from "~/realms/ui/Breadcrumb";
import type { Route } from "./+types/care-group";

export async function loader({ request, params }: Route.LoaderArgs) {
  const realm = realmFrom(params);
  const db = getDb();
  const page = await careGroupPage(db, realm.slug, params.group);
  if (!page) notFound();
  const memberSlugs = new Set(page.members.map((m) => m.slug));
  const safe = (await tankmateGuide(db, realm.slug)).filter(
    (r) => r.subject.realm === realm.slug && memberSlugs.has(r.subject.slug) && r.verdict !== "eats",
  );
  const byCompanion = new Map<string, (typeof safe)[number]>();
  for (const row of safe) {
    const key = `${row.companion.realm}/${row.companion.slug}`;
    const seen = byCompanion.get(key);
    if (!seen || (seen.verdict === "safe" && row.verdict === "adults_only")) byCompanion.set(key, row);
  }
  const tankmates = [...byCompanion.entries()].map(([key, r]) => ({
    key,
    name: r.companionNames[0] ?? r.companion.name,
    to: `/${r.companion.realm}/${r.companion.slug}`,
    verdict: r.verdict,
    note: r.note,
  }));
  const path = groupPath(realm.slug, page.group.slug);
  return {
    realm,
    ...page,
    tankmates,
    path,
    summary: await linkedText(db, realm.slug, page.group.summary, path),
    shelves: await careGroupShelves(db, realm.slug, page.group.id),
    foot: await pageFoot(db, path, request),
  };
}

export const meta: Route.MetaFunction = ({ loaderData: data }) => described({ title: [data.group.name, data.realm.name], description: data.group.summary, image: data.cover?.url });

export default function CareGroup({ loaderData }: Route.ComponentProps) {
  const { realm, group, cover, layers, members, tankmates, summary, shelves, path, foot } = loaderData;
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <Breadcrumb realm={realm} />
      <div className="mt-4 grid gap-8 md:grid-cols-[1fr_20rem]">
        <div>
          <h1>{group.name}</h1>
          <Heart path={path} state={foot.favourite} />
          <p className="mt-4 max-w-2xl">
            <LinkedText segments={summary} />
          </p>
        </div>
        <Infobox title={group.name} photo={cover} alt={`a species in ${group.name}`} />
      </div>

      <div className="mt-5 max-w-3xl">
        <CareSheet fields={realm.careFields} layers={layers} level="group" />
      </div>

      <Box title="what this covers" className="mt-5">
        <ul className="space-y-4">
          {members.map((m) => (
            <li key={m.id}>
              <TextLink to={`/${realm.slug}/${m.slug}`}>{m.names[0] ?? m.scientificName}</TextLink>
              {Object.keys(m.care).length > 0 ? <span className="ml-2 text-sm text-muted">with its own differences</span> : null}
              {m.variants.length > 0 ? (
                <p className="mt-1 text-sm">
                  {m.variants.map((v, i) => (
                    <span key={v.id}>
                      {i > 0 ? ", " : null}
                      <TextLink to={`/${realm.slug}/${m.slug}/${v.slug}`}>{v.name}</TextLink>
                    </span>
                  ))}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      </Box>

      {tankmates.length > 0 ? (
        <Box title="good tankmates" className="mt-5">
          <div className="mt-3">
            <TankmateList entries={tankmates} />
          </div>
        </Box>
      ) : null}
      <SeeAlso shelves={shelves} />
      <PageFoot realm={realm.slug} path={path} foot={foot} />
    </main>
  );
}
