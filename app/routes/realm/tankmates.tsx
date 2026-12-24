// DESIGN.md §6: the tankmate guide, built from the verdicts.
import { tankmateGuide } from "~/catalogue/queries.server";
import { tankmateQuestions } from "~/catalogue/tankmates";
import { TankmateList } from "~/catalogue/ui/TankmateList";
import { getDb } from "~/db/client.server";
import { notFound, realmFrom } from "~/realms/params";
import { TextLink } from "~/ui/TextLink";
import { titled } from "~/ui/titled";
import { Breadcrumb } from "~/realms/ui/Breadcrumb";
import { Box } from "~/ui/Box";
import type { Route } from "./+types/tankmates";

export async function loader({ params }: Route.LoaderArgs) {
  const realm = realmFrom(params);
  const rows = await tankmateGuide(getDb(), realm.slug);
  if (rows.length === 0) notFound();
  const subjects = [...new Map(rows.map((r) => [`${r.subject.realm}/${r.subject.slug}`, r.subject])).entries()];
  const sections = subjects.map(([key, subject]) => ({
    key,
    subject,
    entries: rows
      .filter((r) => r.subject.slug === subject.slug && r.subject.realm === subject.realm)
      .map((r) => ({
        key: `${r.companion.realm}/${r.companion.slug}`,
        name: r.companionNames[0] ?? r.companion.name,
        to: `/${r.companion.realm}/${r.companion.slug}`,
        verdict: r.verdict,
        note: r.note,
      })),
  }));
  return { realm, questions: tankmateQuestions(rows), sections };
}

export const meta: Route.MetaFunction = ({ loaderData: data }) => titled("tankmates", data.realm.name);

export default function Tankmates({ loaderData }: Route.ComponentProps) {
  const { realm, questions, sections } = loaderData;
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <Breadcrumb realm={realm} />
      {questions.map((q) => (
        <h1 key={q} className="mt-4">
          {q}
        </h1>
      ))}
      <p className="mt-3 max-w-2xl text-muted">
        safe means it leaves them alone, babies included. safe with adults only means grown ones are fine but young
        ones get eaten. a heavily planted tank keeps more young alive either way.
      </p>
      {sections.map((s) => (
        <Box
          key={s.key}
          title={
            <>
              with <TextLink to={`/${s.subject.realm}/${s.subject.slug}`}>{s.subject.name}</TextLink>
            </>
          }
          className="mt-5"
        >
          <div className="mt-3">
            <TankmateList entries={s.entries} />
          </div>
        </Box>
      ))}
    </main>
  );
}
