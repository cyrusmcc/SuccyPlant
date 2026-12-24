// DESIGN.md §2.3: a realm's front door.
import { realmOverview, tankmateGuide } from "~/catalogue/queries.server";
import { tankmateQuestions } from "~/catalogue/tankmates";
import { getDb } from "~/db/client.server";
import { realmFrom } from "~/realms/params";
import { Cover } from "~/catalogue/ui/Photo";
import { SectionShelves } from "~/catalogue/ui/SectionShelves";
import { PageFoot } from "~/catalogue/ui/PageFoot";
import { TextLink } from "~/ui/TextLink";
import { Box } from "~/ui/Box";
import { described } from "~/ui/titled";
import type { Route } from "./+types/home";

export async function loader({ params }: Route.LoaderArgs) {
  const realm = realmFrom(params);
  const db = getDb();
  const overview = await realmOverview(db, realm.slug);
  const questions = overview.hasTankmates ? tankmateQuestions(await tankmateGuide(db, realm.slug)) : [];
  return { realm, ...overview, questions };
}

export const meta: Route.MetaFunction = ({ loaderData: data }) => described({ title: [data.realm.name], description: `${data.realm.name} on nichepedia: ${data.realm.tagline}` });

export default function RealmHome({ loaderData }: Route.ComponentProps) {
  const { realm, groups, sections, questions } = loaderData;
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <div className="border border-ink bg-accent px-6 py-8">
        <h1>{realm.name}</h1>
        <p className="mt-2 text-lg">{realm.tagline}</p>
      </div>

      {groups.length > 0 ? (
        <Box title="care guides" className="mt-5">
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {groups.map((g) => (
              <li key={g.id}>
                <Cover photo={g.cover} />
                <TextLink to={`/${realm.slug}/care/${g.slug}`} className="mt-3 block font-display text-xl font-bold">
                  {g.name}
                </TextLink>
                <p className="mt-1 text-sm text-muted">{g.summary}</p>
              </li>
            ))}
          </ul>
        </Box>
      ) : null}

      {questions.length > 0 ? (
        <Box title="tankmates" className="mt-5">
          {questions.map((q) => (
            <p key={q} className="mt-1">
              <TextLink to={`/${realm.slug}/tankmates`}>{q}</TextLink>
            </p>
          ))}
        </Box>
      ) : null}

      <SectionShelves realm={realm.slug} sections={sections} />
      <PageFoot realm={realm.slug} path={`/${realm.slug}`} foot={{ linksHere: 0, nearby: [] }} />
    </main>
  );
}
