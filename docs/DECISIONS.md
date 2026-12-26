# Decisions

Why each pin and choice is what it is. Update when a decision changes (CLAUDE.md rule 9). Product
decisions live in `docs/design/DESIGN.md` §9.

## Stack

### React Router 8 framework mode, not Next.js
The owner's projects standardise on React. React Router's framework mode gives server rendering,
loaders and actions, and builds to a plain Node server that runs anywhere, which suits a single
Coolify box on Hetzner with no platform lock-in.

### TypeScript pinned to 6.0.3, not 7
`typescript-eslint@8.76.0` supports `typescript >=4.8.4 <6.1.0`. On TS 7 the type-aware lint rules
stop working, and those are guardrails. Move to 7 once typescript-eslint supports it.

### Node 24 (`.nvmrc`)
Current LTS line, matching the owner's other projects.

### Fonts self-hosted through Fontsource
Loading from Google Fonts sends every visitor's IP address to Google, which has been ruled a GDPR
breach in Germany. The fonts ship in the bundle instead.

### Better Auth for accounts, with its telemetry off
Self-hosted, stores everything in our own Postgres through the Drizzle adapter, and needs no
third-party service. Its anonymous usage telemetry is switched off; nothing about keepers leaves the
server. Email verification is not on. Password reset is on only where a mail provider is configured.

### Our forms go through Better Auth's handler, not `auth.api`
`auth.api` skips Better Auth's rate limiter, so the sign-in form allowed unlimited password guesses
while `/api/auth` allowed three every ten seconds. `postToAuth` hands the same request to the handler
in process. The limiter counts by the address in `x-forwarded-for`, which Traefik sets to the visitor's
own; a second proxy in front would need `advanced.ipAddress.trustedProxies`, or everyone shares one
count. Counts are in memory, which is right for one server.

### Resend for the one email, called with `fetch`
One plain POST, so no client library. Without `RESEND_API_KEY` and `MAIL_FROM` the site runs and does
not offer resets, so nothing blocks on having a mail account.

### The database pool lets the process exit when idle
On a deploy the old container gets SIGTERM and stops accepting visits at once, but the pool's idle
connections kept it running for ten more seconds, and visits still sent to it failed. With
`allowExitOnIdle` it finishes the requests it has and is gone. Closing the pool on the signal instead
would cut off a request between two queries.

### Realms at paths, not subdomains
One cookie and one deploy, and a keeper moving between realms stays signed in without cross-domain
session work.

### The site's own host is in `allowedActionOrigins`

Traefik ends TLS and forwards plain HTTP, and react-router-serve does not trust its forwarded
headers, so the server sees an `http://` request while browsers send an `https://` Origin. React
Router's cross-site check refused every form post, sign-up and sign-in included, until
`succy.icdtea.com` was listed in `react-router.config.ts`.

### Infrastructure keeps the name succy
The rename to nichepedia covers what people see. The repository, the databases and their user, and
`succy.icdtea.com` keep the old name: renaming a live database is risk for something nobody sees,
and the address changes once, when a new one is chosen.

### Search is one query, no index
`app/search/` matches every name with `ilike` in a single query. The catalogue is a few thousand
names, which Postgres reads through in milliseconds; a trigram index can come if that stops being so.

### One Docker image, migrations on start
Coolify builds the `Dockerfile`. The container applies pending migrations before it serves, so a
deploy can never run new code on an old schema. Migrations and the first-deploy seed run from their
TypeScript source through `tsx`, which is why `tsx` is a runtime dependency and the image carries
`app/`, `seed/`, `scripts/` and `drizzle/`; compiling them separately would mean a second build for
a few scripts.

### Page links rebuilt whole on every start, not kept up to date row by row
`page_links` is derived from the catalogue, so it is rebuilt from scratch: by the seed, and by the
container after migrating. A few hundred pages rebuild in well under a second, and a derived table
that is only ever rebuilt can't drift. When pages start being edited on the site, the edit's action
will rebuild it the same way until that is measurably too slow.

### Imported species need an English Wikipedia article
A hobby genus can hold hundreds of species that only taxonomists know (Ficus has over 800). Having
an article is a plain, checkable sign that people keep or talk about a species, and it is also
where the intro comes from, so a kept species never arrives without one. The list of genera in
`app/realms/sections.ts` is the other half of the filter.

### Photos are linked from their source, not copied
Each imported photo is shown from the source's own copy with its author, licence and a link back,
which is what the licences ask. Copying files in would mean storage and keeping credits in step
with their sources, for no gain until keepers upload photos of their own.

### Open licences first, non-commercial ones only to fill a bare page
Public domain, CC0, CC BY and CC BY-SA photos can stay whatever nichepedia becomes, so they come first.
iNaturalist's default is CC BY-NC, and with open licences alone two pages in five had no photo, so a
page with fewer than three open photos may use them while nichepedia is free and carries no ads. The
licence is stored with each photo, so `delete from photos where licence like '%-nc%'` undoes it.
Photos that forbid changes are left out, since cards crop them, and so is anything with no licence:
a search engine or a shop finding a picture isn't permission. The shrimp game's reference pictures
belong to the breeders and photographers named on them, so they are out too.

### An import carries on when Openverse runs out
Without an account Openverse allows ten searches a day (its `x-ratelimit-limit-anon_search` header,
December 2026), and then asks for a wait of up to a day. It is only asked about pages every other source
left bare, so when it says it is spent the run goes on without it. An account would allow more. The
sources an import can't do without still stop it, and running it again picks up where it was.

## Testing

### Database tests use a real Postgres named by `TEST_DATABASE_URL`, not Testcontainers
The plan named Testcontainers. Docker isn't always available where the code is worked on, and a
Postgres URL works the same against a local server, a CI service container or anything else. The
database tests run one file at a time against that database and wipe the catalogue tables, so the
URL must never point at real data. With the URL unset they skip locally; in CI they fail instead,
since a skipped suite proves nothing.

### Playwright runs Chromium and Firefox
The owner develops in a Firefox-based browser, and Chromium-only testing missed real bugs on other
projects. Where a container has no Playwright build of Chromium, `PW_CHROMIUM_EXECUTABLE` points at a
system one; it changes the binary, not what is tested.

### End-to-end tests run against the built server and the test database
`playwright.config.ts` builds the production server, migrates and seeds the database named by
`TEST_DATABASE_URL`, and starts the server on it, because the dev server passing is not evidence of
what ships. The browser tests and the Vitest database tests share that database; `verify` runs them
one after the other, never at once.

### `only-throw-error` allows React Router's `data()`
A loader answers with a status, such as a 404, by throwing `data(null, { status })`. That is the
framework's contract, not a shortcut, so the rule allows exactly that type from `react-router` and
still rejects every other non-Error throw.

## Data

### The 2021 plant profiles were carried over with three fixes
All 50 profiles moved into `seed/data/plants-2021.json`, with their codes mapped onto the plants
realm's fields (size and difficulty became care fields so nothing was dropped). The dragon tree's
summary described a different plant and was rewritten; an outdated, offensive common name became
"inch plant"; "peace lilly" was corrected. The remaining summaries are Wikipedia text and carry that
attribution in `summary_source`, which CC BY-SA requires us to show.
