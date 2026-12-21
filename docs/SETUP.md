# Setup

## First run

```
nvm use                 # Node 24
npm install
npx playwright install chromium firefox
npm run dev             # http://localhost:5274
```

## Checks

`npm run verify` runs the type check, lint, unit tests and the Playwright suite in Chromium and
Firefox. The Playwright suite builds the app and starts the built server on port 5275 itself.

If Playwright can't download its browsers (a locked-down container), set
`PW_CHROMIUM_EXECUTABLE` to a local Chromium and run `npx playwright test --project chromium`. That
run does not cover Firefox; CI does.
