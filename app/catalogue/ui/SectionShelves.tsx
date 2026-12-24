// DESIGN.md §2.3: the shelves a realm is browsed by.
import { taxonPath } from "~/catalogue/paths";
import type { RealmSlug } from "~/realms/schema";
import { TextLink } from "~/ui/TextLink";
import type { RealmSection } from "../sections.server";
import { Cover } from "./Photo";

const anchor = (name: string) => name.replace(/[^a-z]+/g, "-");

export function SectionShelves({ realm, sections }: { realm: RealmSlug; sections: readonly RealmSection[] }) {
  return (
    <>
      {sections.length > 1 ? (
        <nav aria-label="shelves" className="mt-10 flex flex-wrap gap-x-5 gap-y-2">
          {sections.map((s) => (
            <a key={s.name} href={`#${anchor(s.name)}`} className="underline decoration-accent decoration-2 underline-offset-4">
              {s.name}
            </a>
          ))}
        </nav>
      ) : null}
      {sections.map((s) => (
        <section key={s.name} id={anchor(s.name)} aria-label={s.name} className="mt-10">
          <h2 className="font-hand text-4xl">{s.name}</h2>
          <ul className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {s.cards.map((c) => (
              <li key={c.slug}>
                <Cover photo={c.cover} />
                <TextLink to={taxonPath(realm, c.slug)} className="mt-2 inline-block font-medium">
                  {c.name}
                </TextLink>
                {c.size > 0 ? <span className="ml-2 font-mono text-xs text-muted">{c.size}</span> : null}
                {c.known.length > 0 ? <span className="block text-sm text-muted">{c.known.join(", ")}</span> : null}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
