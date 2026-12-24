// DESIGN.md §2.3: the shelves a realm is browsed by.
import { taxonPath } from "~/catalogue/paths";
import type { RealmSlug } from "~/realms/schema";
import { anchorOf } from "~/realms/sections";
import { TextLink } from "~/ui/TextLink";
import type { RealmSection } from "../sections.server";
import { Cover } from "./Photo";
import { Box } from "~/ui/Box";

export function SectionShelves({ realm, sections }: { realm: RealmSlug; sections: readonly RealmSection[] }) {
  return (
    <>
      {sections.length > 1 ? (
        <nav aria-label="shelves" className="mt-6 flex flex-wrap gap-x-5 gap-y-2">
          {sections.map((s) => (
            <a key={s.name} href={`#${anchorOf(s.name)}`} className="text-link underline underline-offset-2">
              {s.name}
            </a>
          ))}
        </nav>
      ) : null}
      {sections.map((s) => (
        <Box key={s.name} title={s.name} id={anchorOf(s.name)} className="mt-5">
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {s.cards.map((c) => (
              <li key={c.slug}>
                <Cover photo={c.cover} />
                <TextLink to={taxonPath(realm, c.slug)} className="mt-2 inline-block font-medium">
                  {c.name}
                </TextLink>
                {c.size > 0 ? <span className="ml-2 text-sm text-muted">{c.size}</span> : null}
                {c.known.length > 0 ? <span className="block text-sm text-muted">{c.known.join(", ")}</span> : null}
              </li>
            ))}
          </ul>
        </Box>
      ))}
    </>
  );
}
