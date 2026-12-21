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

The site ships as the `Dockerfile` image: a Node 24 server on port 3000 that applies pending
migrations every time it starts, then serves. Its health check is `/healthz`.

1. In Coolify, add a **PostgreSQL 16** database resource. Note its internal connection URL.
2. Add an **application** from this repository, build pack **Dockerfile**, port **3000**.
3. Set its environment variables:
   - `DATABASE_URL`: the database's internal URL
   - `BETTER_AUTH_SECRET`: `openssl rand -base64 32`, generated once and kept
   - `BETTER_AUTH_URL`: `https://succy.icdtea.com`
4. Domain: `https://succy.icdtea.com`. Point a DNS `A` record for `succy.icdtea.com` at the Hetzner
   server; Coolify issues the certificate.
5. Deploy. Once it is up, seed the catalogue once, from the application's terminal in Coolify:
   `node_modules/.bin/tsx scripts/seed.ts --first-deploy`. It refuses if the catalogue already has
   anything in it.
6. Turn on Coolify's scheduled backups for the database before anyone signs up.
