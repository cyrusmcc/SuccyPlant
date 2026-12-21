import { migrate } from "drizzle-orm/node-postgres/migrator";
import { createDb, type Db } from "./client.server";

/**
 * The test database, migrated. Undefined when TEST_DATABASE_URL is unset so a database test can
 * skip locally; in CI an unset URL is an error, because a skipped suite proves nothing.
 */
export async function openTestDb(): Promise<{ db: Db; close: () => Promise<void> } | undefined> {
  const url = process.env["TEST_DATABASE_URL"];
  if (!url) {
    if (process.env["CI"]) throw new Error("TEST_DATABASE_URL must be set in CI");
    return undefined;
  }
  const { db, pool } = createDb(url);
  await migrate(db, { migrationsFolder: "drizzle" });
  return { db, close: () => pool.end() };
}
