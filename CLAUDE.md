# Working in this repo: nichepedia

nichepedia is one site for keepers of living things, split into four realms: shrimp, fish, plants and
reptiles. Read this first, then `docs/design/README.md` for how the design documents are governed,
`docs/design/DESIGN.md` for what the site is, `docs/design/STYLE.md` for how it looks and talks,
`docs/ARCHITECTURE.md` for how the code is wired, `docs/DECISIONS.md` for why each pin and choice
went the way it did, and `docs/SETUP.md` for setup, deployment and release.

The rules are carried over from the owner's other projects, where each one was learned by breaking
it.

## The rules

1. **Never weaken a guardrail to make something pass.** Strict TypeScript, lint rules and tests are
   fixed points. Never loosen `tsconfig`, add an `eslint-disable`, widen a type to `any`, skip a test
   or delete an assertion to get green. If a guardrail seems wrong, argue it explicitly.
2. **Never silently drop behaviour.** When rewriting something, list what it does first and carry
   all of it. If something should go, say so and get agreement before removing it. If part of a task
   can't be done, say which part and why.
3. **Root-cause once.** Reproduce it, explain the mechanism, then fix it. If you can't explain why it
   broke, you haven't found the bug.
4. **No temporary code.** No `TODO: fix later`, no commented-out alternatives, no dual code paths
   kept just in case. Provisional things go in the plan, not the source.
5. **Search before building.** Grep before writing a utility, component or constant. Extend a
   near-match instead of forking it.
6. **No backward-compatibility scaffolding.** Pre-launch there are no outside consumers. Change the
   call sites; no shims or adapters.
7. **Keep files small.** Soft limit 400 lines for a module or component. Crossing it means splitting.
8. **Comments explain why, never what.**
9. **Docs change in the same commit as the code.** If a change makes this file, anything in `docs/`
   or the README untrue, fix it in that commit. When code breaks a documented rule, the code is the
   bug.
10. **Leave no dead code.** Delete unused exports, files, assets and dependencies on the spot.
11. **Verify in the real target.** The dev server passing is not evidence. Build it, run the built
    server, and say what you ran and what it printed.
12. **Report honestly.** Say what is incomplete, untested or uncertain. Show failing output.
13. **The design documents are the truth and change only by agreement.** `DESIGN.md` and `STYLE.md`
    are never edited to match work in progress or to fill a gap. Code that implements a section cites
    it in its header comment (`// DESIGN.md §4.1`). Everything else is in `docs/design/README.md`.

## Commits

- Every commit is authored by the owner alone. No `Co-Authored-By` trailer, no session link, no
  "generated with" line, in any commit or PR description.
- Commit finished work as it finishes. Work in progress stays out of the history.
- Stage paths, never `git add -A`. Don't bundle deletions with behaviour changes.
- Committing is local. Push only when the owner asks, and only to the agreed branch. Ask before
  opening a pull request.
- House style: the subject is a plain sentence about behaviour, no conventional-commit prefix, no
  trailing period. The body is prose about the mechanism and why, and ends with what was run.

## Testing

Tests are written with the code, in the same change. The goal is tests that fail when something is
broken and stay quiet otherwise, not coverage.

- **Unit (Vitest):** pure logic. Care resolution, realm configs, validation, imports and exports.
  Files sit beside the code as `*.test.ts`.
- **Integration (Vitest, real Postgres):** anything that touches the database runs against a real
  Postgres named by `TEST_DATABASE_URL`, never a mock. Files are `*.db.test.ts` and are skipped only
  when that variable is unset, which `verify` treats as a failure in CI.
- **Browser (Playwright):** anything about real focus, layout, input or navigation, in Chromium and
  Firefox both. Tests assert what a person sees and can do, not markup.
- Never assert current-but-wrong behaviour to get green. If something is hard to test, fix the
  design.

## Code invariants

- **Realms are data.** A realm's name, tagline, care fields and variant kinds live in
  `app/realms/realms.ts`, validated by Zod. Pages read the config; nothing branches on a realm slug
  except the config itself.
- **Care is written once.** Values live on the most general level they are true for and are
  resolved downward by `app/care/resolve.ts` (DESIGN.md §4.1). A variant stores only what differs.
- **Colours, type and accents come from `app/theme.css`.** No hex literals in TypeScript
  (lint enforces it). A realm's accent comes from `data-realm` on an ancestor.
- **Server-only code lives in `*.server.ts`** so it can never reach the client bundle.
- **Validate at the edge.** Every action parses its form data with Zod before touching the database.
- **Secrets stay in `.env.local` or the deployment environment.** Never in the source or the bundle.
- **Versions are pinned exactly.** Read `docs/DECISIONS.md` before changing one.

## Commands

```
nvm use && npm install && npx playwright install chromium firefox   # first setup
npm run dev          # http://localhost:5274
npm run typecheck    npm run lint    npm run test    npm run e2e
npm run build && npm start           # the built server, which is what ships
npm run verify       # typecheck + lint + test + e2e
```
