# Setup

## First run

```
nvm use                 # Node 24
npm install
npx playwright install chromium firefox
cp .env.example .env.local
npm run db:migrate
npm run db:seed
npm run dev             # http://localhost:5274
```

## Postgres

Any Postgres 16 or newer. Create a role and two databases, one for development and one the tests
are free to wipe:

```
createuser --login --pwprompt succy
createdb --owner succy succy
createdb --owner succy succy_test
```

Then set `DATABASE_URL` and `TEST_DATABASE_URL` in `.env.local` (see `.env.example`), and give
`BETTER_AUTH_SECRET` a long random value (`openssl rand -base64 32`). The app,
the scripts and Vitest all read that file; it is gitignored.

## Checks

`npm run verify` runs the type check, lint, unit tests and the Playwright suite in Chromium and
Firefox. The Playwright suite builds the app, migrates and seeds `TEST_DATABASE_URL`, and starts the
built server on port 5275 itself. Both test suites wipe that database's catalogue.

If Playwright can't download its browsers (a locked-down container), set
`PW_CHROMIUM_EXECUTABLE` to a local Chromium and run `npx playwright test --project chromium`. That
run does not cover Firefox; CI does.

## Continuous integration

`.github/workflows/verify.yml` runs on every push: `npm run verify` against a Postgres 16 service
with Playwright's Chromium and Firefox, and a second job that builds the Docker image, starts it
against its own Postgres, seeds it and fetches `/healthz` and `/shrimp`.

## Deploying on Coolify

Live at https://succy.icdtea.com. The site ships as the `Dockerfile` image: a Node 24 server on
port 3000 that applies pending migrations every time it starts, then serves.

How it is set up:

- **Database:** its own login and database in the shared private Postgres 17 (`shared-postgres`,
  Coolify project `shared`), never a database shared with another app. Backups run daily at 03:00
  UTC, keep 14, and are stored locally only.
- **Application:** repository `cyrusmcc/SuccyPlant`, spelled with that casing because Coolify's
  push webhooks match on it. Build pack Dockerfile, port 3000, auto-deploy on push. It follows
  `main`, so merging a pull request is what puts it live.
- **Health check:** `/healthz` on host `127.0.0.1`. Docker containers have no IPv6 by default, and
  on Alpine `localhost` resolves to `::1` first, so a probe of `localhost` finds nothing listening.
- **Environment:** `DATABASE_URL`, `BETTER_AUTH_SECRET` (generated once with
  `openssl rand -base64 32` and kept), `BETTER_AUTH_URL=https://succy.icdtea.com`.
- **Password reset email (optional):** `RESEND_API_KEY` and `MAIL_FROM` (such as
  `nichepedia <hello@example.com>`, on a domain verified with Resend). Without both, the site does not
  offer resets.
- **DNS:** a wildcard `*.icdtea.com` record already points at the server; Coolify issues the
  certificate.
- **Form posts:** the host is listed in `allowedActionOrigins` in `react-router.config.ts`. A new
  domain goes there and in `BETTER_AUTH_URL`, which also spells the sitemap and canonical addresses,
  or React Router refuses every form post as cross-site.
- **Catalogue:** seeded once on the first deploy, from the app's terminal:
  `node_modules/.bin/tsx scripts/seed.ts --first-deploy`. It refuses if the catalogue already has
  anything in it, so running it again is harmless.
- **Open data:** `node_modules/.bin/tsx scripts/import-open-data.ts --dry-run [realm or realm/genus...]` reads
  the open sources for the genera in `app/realms/sections.ts` and prints what
  it found without writing. Without `--dry-run` it adds missing species as stubs and fills only empty
  fields, so it is safe to run again; take a database backup first all the same. Naming one
  genus, such as `plants/delosperma`, reads only that and skips the realm's bare pages and line photos.
