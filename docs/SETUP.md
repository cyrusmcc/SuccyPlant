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
