import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { expect, it } from "vitest";

const url = process.env["TEST_DATABASE_URL"];
const useThePool = `
  import { getDb } from "./app/db/client.server.ts";
  getDb().execute("select 1").then(() => console.log("done"));
`;

it.runIf(url)("a finished process exits at once, not when its idle connections time out", async () => {
  const run = promisify(execFile)("node_modules/.bin/tsx", ["--input-type=module", "-e", useThePool], {
    env: { ...process.env, DATABASE_URL: url },
    timeout: 6_000,
  });
  expect((await run).stdout).toContain("done");
}, 10_000);
