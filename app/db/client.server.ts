import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as catalogue from "~/catalogue/schema";

export const schema = { ...catalogue };

export function createDb(connectionString: string) {
  const pool = new pg.Pool({ connectionString });
  return { db: drizzle(pool, { schema }), pool };
}

export type Db = ReturnType<typeof createDb>["db"];

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set; see .env.example`);
  return value;
}

let shared: Db | undefined;

/** The app's one pool, created on first use so importing this module never needs a database. */
export function getDb(): Db {
  shared ??= createDb(requireEnv("DATABASE_URL")).db;
  return shared;
}
