import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const testDatabase = process.env["TEST_DATABASE_URL"];
if (!testDatabase) throw new Error("TEST_DATABASE_URL is not set; the browser tests seed it and run against it");

const port = 5275;
// Containers without Playwright's own Chromium build can point at a system one.
const chromiumPath = process.env["PW_CHROMIUM_EXECUTABLE"];

export default defineConfig({
  testDir: "e2e",
  forbidOnly: Boolean(process.env["CI"]),
  reporter: process.env["CI"] ? "github" : "list",
  use: { baseURL: `http://localhost:${port}`, trace: "off" },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], ...(chromiumPath ? { launchOptions: { executablePath: chromiumPath } } : {}) },
    },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
  ],
  webServer: {
    command: "npm run build && npx tsx scripts/migrate.ts && npx tsx scripts/seed.ts && npx tsx e2e/import-sample.ts && npm start",
    env: { DATABASE_URL: testDatabase, PORT: String(port), BETTER_AUTH_URL: `http://localhost:${port}` },
    url: `http://localhost:${port}/healthz`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
