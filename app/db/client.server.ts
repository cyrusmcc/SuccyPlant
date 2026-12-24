import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as auth from "~/auth/schema";
import { requireEnv } from "~/env.server";
import * as catalogue from "~/catalogue/schema";
import * as genes from "~/genes/schema";
import * as lists from "~/lists/schema";

export const schema = { ...catalogue, ...genes, ...lists, ...auth };

export function createDb(connectionString: string) {
  // An idle connection would hold a stopping server open for ten seconds, refusing every visit still sent to it.
  const pool = new pg.Pool({ connectionString, allowExitOnIdle: true });
  return { db: drizzle(pool, { schema }), pool };
}

export type Db = ReturnType<typeof createDb>["db"];


let shared: Db | undefined;

/** The app's one pool, created on first use so importing this module never needs a database. */
export function getDb(): Db {
  shared ??= createDb(requireEnv("DATABASE_URL")).db;
  return shared;
}
