// DESIGN.md §2.3: a realm's front door.
import { realmOverview, tankmateGuide } from "~/catalogue/queries.server";
import { tankmateQuestions } from "~/catalogue/tankmates";
import { getDb } from "~/db/client.server";
import { realmFrom } from "~/realms/params";
import { PageFoot } from "~/catalogue/ui/PageFoot";
import { PhotoSlot } from "~/ui/PhotoSlot";
import { TextLink } from "~/ui/TextLink";
import type { Route } from "./+types/home";

export async function loader({ params }: Route.LoaderArgs) {
  const realm = realmFrom(params);
  const db = getDb();
  const overview = await realmOverview(db, realm.slug);
  const questions = overview.hasTankmates ? tankmateQuestions(await tankmateGuide(db, realm.slug)) : [];
  return { realm, ...overview, questions };
}

export const meta: Route.MetaFunction = ({ loaderData: data }) => [{ title: `${data.realm.brand} · succy` }];

export default function RealmHome({ loaderData }: Route.ComponentProps) {
  const { realm, groups, species, questions } = loaderData;
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="font-hand text-7xl leading-none">{realm.brand}</h1>
      <p className="mt-2 text-lg text-muted">{realm.tagline}</p>

      {groups.length > 0 ? (
        <section aria-labelledby="guides" className="mt-10">
          <h2 id="guides" className="font-hand text-4xl">
            care guides
          </h2>
          <ul className="mt-3 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {groups.map((g) => (
              <li key={g.id} className="rounded-card border-2 border-ink bg-card p-4">
                <PhotoSlot label="no photo yet" />
                <TextLink to={`/${realm.slug}/care/${g.slug}`} className="mt-3 block font-hand text-3xl no-underline">
                  {g.name}
                </TextLink>
                <p className="mt-1 text-sm text-muted">{g.summary}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {questions.length > 0 ? (
        <section aria-labelledby="tankmates" className="mt-10 rounded-card border-2 border-ink bg-accent-soft p-5">
          <h2 id="tankmates" className="font-hand text-4xl">
            tankmates
          </h2>
          {questions.map((q) => (
            <p key={q} className="mt-1">
              <TextLink to={`/${realm.slug}/tankmates`}>{q}</TextLink>
            </p>
          ))}
        </section>
      ) : null}

      <section aria-labelledby="everything" className="mt-10">
        <h2 id="everything" className="font-hand text-4xl">
          everything in {realm.name}
        </h2>
        <ul className="mt-3 grid gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
          {species.map((s) => (
            <li key={s.id}>
              <TextLink to={`/${realm.slug}/${s.slug}`}>{s.names[0] ?? s.scientificName}</TextLink>
              {s.names.length > 0 ? <span className="ml-2 text-sm italic text-muted">{s.scientificName}</span> : null}
            </li>
          ))}
        </ul>
      </section>
      <PageFoot realm={realm.slug} path={`/${realm.slug}`} foot={{ linksHere: 0, nearby: [] }} />
    </main>
  );
}
