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

### Realms at paths, not subdomains
One cookie and one deploy, and a keeper moving between realms stays signed in without cross-domain
session work.

## Testing

### Playwright runs Chromium and Firefox
The owner develops in a Firefox-based browser, and Chromium-only testing missed real bugs on other
projects. Where a container has no Playwright build of Chromium, `PW_CHROMIUM_EXECUTABLE` points at a
system one; it changes the binary, not what is tested.

### End-to-end tests run against the built server
`playwright.config.ts` builds and starts the production server, because the dev server passing is
not evidence of what ships.
