# Architecture

One React Router 8 app in framework mode, server-rendered, deployed as a single Node server.

## Layout

Grouped by feature, not by kind.

| path | what lives there |
|---|---|
| `app/root.tsx` | the HTML shell, site header and footer, response headers and the error page |
| `app/routes.ts` | the route table; route modules live in `app/routes/` |
| `app/realms/` | the realm configs (`realms.ts`) and their Zod schema; the only place a realm's fields are defined |
| `app/care/` | care resolution: inheriting values down group, species and variant (DESIGN.md §4.1) |
| `app/genes/` | genes and traits of a species and the genes each variant is made of (DESIGN.md §5.5, §5.6) |
| `app/lists/` | favourites, their private notes and named lists (DESIGN.md §12) |
| `app/explore/` | the trail, keep going, random page and realm ring (DESIGN.md §11), and the home page with its rabbit holes (§2.5) |
| `app/site/` | what the whole site tells the outside: the sitemap, response headers and where to report a mistake (DESIGN.md §14) |
| `app/search/` | search across every name a page goes by (DESIGN.md §2.6) |
| `app/catalogue/` | the catalogue tables: care groups, taxa, variants, grades, lineage, hobby names, tankmates |
| `app/db/` | the Postgres pool (`client.server.ts`) and the migrated test database helper (`testing.ts`) |
| `app/auth/` | accounts: Better Auth setup (`auth.server.ts`), its tables, form schemas and cookie handling |
| `app/env.server.ts` | `requireEnv`, the one way server code reads a required setting |
| `app/ui/` | shared components |
| `app/theme.css` | every colour, font and realm accent, as Tailwind 4 `@theme` tokens |
| `public/doodles/` | the drawn marks (STYLE.md §5) |
| `drizzle/` | generated SQL migrations; never edited by hand |
| `opendata/` | the open-data importer: hobby groups, one reader per source, and the writer (DESIGN.md §13) |
| `seed/` | the starting catalogue for all four realms, its checks, and the loader |
| `scripts/` | `migrate.ts`, `seed.ts`, `rebuild-links.ts` and `import-open-data.ts`; the first two run through `npm run db:migrate` and `npm run db:seed` |
| `e2e/` | Playwright specs |
| `Dockerfile`, `.github/workflows/` | the production image and the CI that verifies and builds it |

## Request flow

A route's `loader` reads data on the server and its `action` handles form posts; components render
from the loader's data. `/healthz` answers `ok` for the deploy's health check.

Every realm page sits under `app/routes/realm/layout.tsx`, which turns an unknown realm into a 404
and sets `data-realm` so the accent follows. Under it: the realm home, `care/:group`, `tankmates`,
`a-to-z/:letter?`, `newest`, `random`, `genes`, `:species`, `:species/:variant` and `:species/genes/:gene`. `:species` is any taxon, so a genus page and
a species page are the same route (`taxon.tsx`), which lists the taxa under it. Static segments win
over `:species`, so no taxon slug may be one of `realmPageSlugs` in `paths.ts` (seed validation refuses it), and no realm slug
may be the first part of another route in `app/routes.ts`.

Queries live in `app/catalogue/queries.server.ts`. Anything a component also needs, such as building
care layers from rows (`layers.ts`) or wording tankmate questions (`tankmates.ts`), stays outside
`.server` files, because React Router refuses a build where a component reaches server-only code.
A loader that finds nothing throws `notFound()` from `app/realms/params.ts`.

## Links between pages

Every page leads somewhere (DESIGN.md §11). Three things do it:

- **Names in text.** `linkify.ts` finds every other page's names in a summary, longest phrase first
  and whole words only, and links each target once. A name the page is about, or one that belongs to
  more than one page, stays plain rather than guessing.
- **Shelves.** `relations.server.ts` builds the see-also rows: the same genus, the same care guide,
  other lines or morphs of one species. They are queried per page and never stored.
- **What links here.** `links.server.ts` turns every relation and every linked name into rows of
  `page_links` (from, to, why). `rebuildLinks` replaces the whole table in one transaction; the seed
  calls it and the container runs `scripts/rebuild-links.ts` on start, so the table always matches
  the catalogue it was built from. `/what-links-here?to=` and each page's foot read it.

Paths to pages come from `paths.ts`, the one place a catalogue URL is spelled.

`page_links` also drives exploring. `/:realm/random` redirects to any page whose path is in that
realm. Keep going asks for pages one and two links away, farthest first and in a fixed order, and
the browser offers the first one not on the trail. The trail itself is only in `sessionStorage`:
the realm layout records each page after it renders, and `useTrail` gives the server and the first
client render an empty trail, so hydration matches and the strip appears a moment later.

## Realms

`app/realms/realms.ts` defines each realm and parses it through `realmSchema` at import, so a bad
config fails at startup and in tests rather than on a page. Components set `data-realm` on an
element to switch the accent colour for everything inside it. The accent tokens are declared with
`@theme inline` so each utility reads `--realm-accent` where it is used; a plain `@theme` token
resolves the variable once at the root, and every realm showed the default accent.

## Database

Postgres through Drizzle. Schema lives beside the feature that owns it (`app/catalogue/schema.ts`)
and `drizzle.config.ts` lists every schema file. Changing a table is: edit the schema, run
`npm run db:generate`, commit the new file in `drizzle/` with the change. The app never imports the
pool at module load; `getDb()` opens it on first use, so a page that needs no data needs no database.

Care values are stored as JSON on the row that owns them (`care`), with a parallel `care_sources`
map from field key to citation. A value with no citation is shown as needing a source.

A gene belongs to one species and says how it passes on. `variant_genes` gives each variant its
genes and how many copies it carries (1 or 2), so a combination is data rather than a name:
"banana pied" is one banana and two piebald. `geneLabel` turns copies into what keepers say ("het
clown", "super pastel"), and the same rows are what a morph calculator would run on later.

A tankmate row is read from the subject's side: it says what the companion does to the subject
(`safe`, `adults_only`, `eats`), so "which fish are safe with shrimp" is every row whose subject is a
shrimp.

The seed is checked by `seed/validate.ts` before it loads, so a care value off its realm's scale or
a parent that doesn't exist fails the unit tests, not the deploy.

## Accounts

Better Auth, email and password, sessions in a cookie. `getAuth()` builds it on first use from
`BETTER_AUTH_SECRET` and `BETTER_AUTH_URL`, on the same pool as everything else. Its own endpoints
answer under `/api/auth/*`; the site's forms reach the same handler in process through `postToAuth`
(`request.server.ts`), so its rate limiter counts them, then pass its `Set-Cookie` headers on with the redirect (`session.server.ts`). The
root loader reads the session for every page so the header can greet the keeper.

## Open data

`scripts/import-open-data.ts` fills the catalogue from open sources, one genus at a time. The genera
are the realm's shelves in `app/realms/sections.ts`, the same list its front page is browsed by. GBIF
lists a genus's accepted species, one Wikidata query per forty species finds names, the English
Wikipedia article and where its photos are, then each kept species gets its article's intro and up to
eight credited photos. A species without an article is left out.

`opendata/photos.ts` decides the photos: the one Wikidata chose, the Commons category and
iNaturalist first. A page still short of three asks wider, one source at a time: Commons by title,
GBIF's other publishers, then Openverse, and takes photos licensed for non-commercial use last.
Afterwards every page the genera didn't reach (an old name, a genus on no shelf) is looked up by name
alone. Commons has no category per line or morph, so theirs are picked by hand in
`opendata/variant-photos.ts`.

Every source answer is parsed with Zod, and all network access goes through one `FetchJson`, which
paces requests per source and which the tests replace with recorded answers in `opendata/fixtures/`;
the browser tests load the same sample. The writer adds what is missing and fills only empty fields,
so it never overwrites the seed or a keeper. Each genus is saved before the next is read, and species
that already have their photos are skipped, so a run that stops is picked up by running it again. A
genus or species whose sources give a bad answer is passed over and listed at the end; three in a row
mean a source is down, and the run stops.
Photos stay where they are hosted and show their credit. The first photo of a page is its cover on
cards elsewhere; a genus or care guide borrows one from a species it holds
(`app/catalogue/photos.server.ts`).

## Favourites and lists

A favourite points at a page by its path, like `page_links`, so one table holds species, morphs,
genes and care guides alike, and a reloaded catalogue keeps them as long as pages keep their
addresses. Titles come from `page_links` when read, and the favourite action refuses a path that
isn't a page. Lists have random ids, so a private list's address can't be guessed; `/lists/:id`
answers 404 to anyone but its keeper until it is shared. Notes never leave `/my/lists`. Every change
goes through `changeLists`, which checks the keeper owns the list and the favourite first. Deleting
an account deletes its favourites and lists.
