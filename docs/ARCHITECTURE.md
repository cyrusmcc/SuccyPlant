# Architecture

One React Router 8 app in framework mode, server-rendered, deployed as a single Node server.

## Layout

Grouped by feature, not by kind.

| path | what lives there |
|---|---|
| `app/root.tsx` | the HTML shell, site header and the error page |
| `app/routes.ts` | the route table; route modules live in `app/routes/` |
| `app/realms/` | the realm configs (`realms.ts`) and their Zod schema; the only place a realm's fields are defined |
| `app/care/` | care resolution: inheriting values down group, species and variant (DESIGN.md §4.1) |
| `app/catalogue/` | the catalogue tables: care groups, taxa, variants, grades, lineage, hobby names, tankmates |
| `app/db/` | the Postgres pool (`client.server.ts`) and the migrated test database helper (`testing.ts`) |
| `app/auth/` | accounts: Better Auth setup (`auth.server.ts`), its tables, form schemas and cookie handling |
| `app/env.server.ts` | `requireEnv`, the one way server code reads a required setting |
| `app/ui/` | shared components |
| `app/theme.css` | every colour, font, radius and shadow, as Tailwind 4 `@theme` tokens |
| `public/doodles/` | the original pot doodles |
| `drizzle/` | generated SQL migrations; never edited by hand |
| `seed/` | the starting catalogue for all four realms, its checks, and the loader |
| `scripts/` | `migrate.ts` and `seed.ts`, run through `npm run db:migrate` and `npm run db:seed` |
| `e2e/` | Playwright specs |
| `Dockerfile`, `.github/workflows/` | the production image and the CI that verifies and builds it |

## Request flow

A route's `loader` reads data on the server and its `action` handles form posts; components render
from the loader's data. `/healthz` answers `ok` for the deploy's health check.

Every realm page sits under `app/routes/realm/layout.tsx`, which turns an unknown realm into a 404
and sets `data-realm` so the accent follows. Under it: the realm home, `care/:group`, `tankmates`,
`:species` and `:species/:variant`. Static segments win over `:species`, so no species slug may be
`care` or `tankmates`, and no realm slug may be `healthz`, `api`, `sign-in`, `sign-up` or
`sign-out`.

Queries live in `app/catalogue/queries.server.ts`. Anything a component also needs, such as building
care layers from rows (`layers.ts`) or wording tankmate questions (`tankmates.ts`), stays outside
`.server` files, because React Router refuses a build where a component reaches server-only code.
A loader that finds nothing throws `notFound()` from `app/realms/params.ts`.

## Realms

`app/realms/realms.ts` defines each realm and parses it through `realmSchema` at import, so a bad
config fails at startup and in tests rather than on a page. Components set `data-realm` on an
element to switch the accent colour for everything inside it.

## Database

Postgres through Drizzle. Schema lives beside the feature that owns it (`app/catalogue/schema.ts`)
and `drizzle.config.ts` lists every schema file. Changing a table is: edit the schema, run
`npm run db:generate`, commit the new file in `drizzle/` with the change. The app never imports the
pool at module load; `getDb()` opens it on first use, so a page that needs no data needs no database.

Care values are stored as JSON on the row that owns them (`care`), with a parallel `care_sources`
map from field key to citation. A value with no citation is shown as needing a source.

A tankmate row is read from the subject's side: it says what the companion does to the subject
(`safe`, `adults_only`, `eats`), so "which fish are safe with shrimp" is every row whose subject is a
shrimp.

The seed is checked by `seed/validate.ts` before it loads, so a care value off its realm's scale or
a parent that doesn't exist fails the unit tests, not the deploy.

## Accounts

Better Auth, email and password, sessions in a cookie. `getAuth()` builds it on first use from
`BETTER_AUTH_SECRET` and `BETTER_AUTH_URL`, on the same pool as everything else. Its own endpoints
answer under `/api/auth/*`; the site's forms don't call them over HTTP but through `auth.api` in
their actions, then pass its `Set-Cookie` headers on with the redirect (`session.server.ts`). The
root loader reads the session for every page so the header can greet the keeper.
