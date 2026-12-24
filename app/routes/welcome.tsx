// DESIGN.md §2.5: the front page, the one place every realm shows up together.
import { Link } from "react-router";
import { getDb } from "~/db/client.server";
import { homePage } from "~/explore/home.server";
import { rabbitHoleFor } from "~/explore/rabbit-holes";
import { RabbitHoleBox } from "~/explore/ui/RabbitHoleBox";
import { TrailBox } from "~/explore/ui/TrailBox";
import { sectionPath } from "~/realms/sections";
import { Box } from "~/ui/Box";
import { TextLink } from "~/ui/TextLink";
import type { Route } from "./+types/welcome";

const doors = [
  { name: "cacti", doodle: "cactus", to: sectionPath("plants", "cacti") },
  { name: "succulents", doodle: "succulent", to: sectionPath("plants", "succulents") },
  { name: "shrimp", doodle: "shrimp", to: "/shrimp" },
  { name: "geckos", doodle: "gecko", to: sectionPath("reptiles", "geckos") },
  { name: "bettas", doodle: "betta", to: sectionPath("fish", "bettas and gouramis") },
  { name: "aroids", doodle: "monstera", to: sectionPath("plants", "aroids") },
];

export async function loader() {
  const hole = rabbitHoleFor(new Date());
  return { hole, ...(await homePage(getDb(), hole)) };
}

export default function Welcome({ loaderData }: Route.ComponentProps) {
  const { hole, pages, biggest, photo } = loaderData;
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="max-w-3xl">The wiki for whatever you got way too into.</h1>
      <p className="mt-4 max-w-3xl text-lg">
        Shrimp grades, gecko genes, cacti that look like rocks. {pages.toLocaleString("en")} pages on the things people
        keep, and every one leads to another.
      </p>
      <nav aria-label="places to start" className="mt-8">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {doors.map((d) => (
            <li key={d.name}>
              <Link to={d.to} className="group block border border-ink bg-card">
                <img src={`/doodles/${d.doodle}.svg`} alt="" className="aspect-square w-full bg-paper p-4" />
                <span className="block border-t border-ink px-3 py-2 font-semibold text-link underline underline-offset-2 group-hover:text-link-hover">
                  {d.name}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_20rem]">
        <RabbitHoleBox hole={hole} photo={photo} />
        <div className="flex flex-col gap-5">
          <Box title="biggest genera">
            <ul className="space-y-1.5">
              {biggest.map((g) => (
                <li key={g.to}>
                  <TextLink to={g.to}>{g.name}</TextLink> <span className="text-muted">{g.size} species</span>
                </li>
              ))}
            </ul>
          </Box>
          <TrailBox className="grow" />
        </div>
      </div>
    </main>
  );
}
