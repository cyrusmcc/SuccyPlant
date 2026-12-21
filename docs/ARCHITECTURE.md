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
| `app/ui/` | shared components |
| `app/theme.css` | every colour, font, radius and shadow, as Tailwind 4 `@theme` tokens |
| `public/doodles/` | the original pot doodles |
| `e2e/` | Playwright specs |

## Request flow

A route's `loader` reads data on the server and its `action` handles form posts; components render
from `useLoaderData`. `/healthz` answers `ok` for the deploy's health check.

## Realms

`app/realms/realms.ts` defines each realm and parses it through `realmSchema` at import, so a bad
config fails at startup and in tests rather than on a page. Components set `data-realm` on an
element to switch the accent colour for everything inside it.
