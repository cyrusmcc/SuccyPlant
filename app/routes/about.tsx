// DESIGN.md §14 and §13: what this is, and whose work it stands on.
import type { ReactNode } from "react";
import { ISSUES } from "~/site/links";
import { Box } from "~/ui/Box";
import { described } from "~/ui/titled";
import type { Route } from "./+types/about";

const sources: { name: string; href: string; gives: string }[] = [
  { name: "GBIF Backbone Taxonomy", href: "https://www.gbif.org/dataset/d7dddbf4-2cf0-4f39-9b2a-bb099caae36c", gives: "scientific names and synonyms, CC BY 4.0" },
  { name: "Wikidata", href: "https://www.wikidata.org", gives: "common names, CC0" },
  { name: "Wikipedia", href: "https://www.wikipedia.org", gives: "short introductions, CC BY-SA, linked from each page that uses one" },
  { name: "Wikimedia Commons", href: "https://commons.wikimedia.org", gives: "photos" },
  { name: "iNaturalist", href: "https://www.inaturalist.org", gives: "photos" },
  { name: "GBIF's publishers, Pl@ntNet among them", href: "https://www.gbif.org", gives: "photos" },
  { name: "Openverse", href: "https://openverse.org", gives: "photos from Flickr and more" },
];

const Out = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} className="text-link underline underline-offset-2 hover:text-link-hover">
    {children}
  </a>
);

export const meta: Route.MetaFunction = () =>
  described({ title: ["about"], description: "What nichepedia is, where its names, words and photos come from, and how to report a mistake." });

export default function About() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <h1>about nichepedia</h1>
      <p className="mt-4">
        a wiki about the shrimp, fish, plants and reptiles people keep, and the lines, morphs and genes they breed. it is free, it has no
        ads, and every page leads to another one.
      </p>
      <Box title="where it comes from" className="mt-8">
        <ul className="space-y-2">
          {sources.map((s) => (
            <li key={s.name}>
              <Out href={s.href}>{s.name}</Out>: {s.gives}
            </li>
          ))}
        </ul>
        <p className="mt-4">every photo keeps its own licence, shown with its photographer on the page it belongs to.</p>
        <p className="mt-3">care ranges, morphs, genes and tankmates are written for nichepedia. a value with no source says it needs one.</p>
      </Box>
      <Box title="before you rely on it" className="mt-5">
        <p>
          care here is a starting point, not advice from a vet. check a second source before you change something an animal depends on, and
          treat any plant as unsafe for pets until you have looked it up.
        </p>
      </Box>
      <Box title="mistakes, and photos of yours" className="mt-5">
        <p>
          if something is wrong, or a photo of yours should be credited differently or taken down, <Out href={ISSUES}>open an issue</Out> with
          the page&apos;s address.
        </p>
      </Box>
    </main>
  );
}
