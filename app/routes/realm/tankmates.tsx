// DESIGN.md §6: the tankmate guide, built from the verdicts.
import { tankmateGuide } from "~/catalogue/queries.server";
import { tankmateQuestions } from "~/catalogue/tankmates";
import { TankmateList } from "~/catalogue/ui/TankmateList";
import { getDb } from "~/db/client.server";
import { notFound, realmFrom } from "~/realms/params";
import { TextLink } from "~/ui/TextLink";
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

export const meta: Route.MetaFunction = ({ loaderData: data }) => [{ title: `tankmates · ${data.realm.brand}` }];

export default function Tankmates({ loaderData }: Route.ComponentProps) {
  const { realm, questions, sections } = loaderData;
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <nav aria-label="breadcrumb" className="text-sm text-muted">
        <TextLink to={`/${realm.slug}`}>{realm.brand}</TextLink>
      </nav>
      {questions.map((q) => (
        <h1 key={q} className="mt-4 font-hand text-6xl leading-none">
          {q}
        </h1>
      ))}
      <p className="mt-3 max-w-2xl text-muted">
        safe means it leaves them alone, babies included. safe with adults only means grown ones are fine but young
        ones get eaten. a heavily planted tank keeps more young alive either way.
      </p>
      {sections.map((s) => (
        <section key={s.key} aria-labelledby={`with-${s.subject.slug}`} className="mt-10">
          <h2 id={`with-${s.subject.slug}`} className="font-hand text-4xl">
            with <TextLink to={`/${s.subject.realm}/${s.subject.slug}`}>{s.subject.name}</TextLink>
          </h2>
          <div className="mt-3">
            <TankmateList entries={s.entries} />
          </div>
        </section>
      ))}
    </main>
  );
}
