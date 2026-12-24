import { sql } from "drizzle-orm";
import { taxa } from "~/catalogue/schema";
import { createDb } from "~/db/client.server";
import { requireEnv } from "~/env.server";
import { catalogue } from "../seed/catalogue";
import { loadCatalogue } from "../seed/load";

const url = requireEnv("DATABASE_URL");
if (process.env["NODE_ENV"] === "production" && !process.argv.includes("--first-deploy")) {
  throw new Error("seeding replaces the whole catalogue; on production pass --first-deploy, and only on an empty database");
}

const { db, pool } = createDb(url);
if (process.argv.includes("--first-deploy")) {
  const [row] = await db.select({ n: sql<number>`count(*)::int` }).from(taxa);
  if ((row?.n ?? 0) > 0) throw new Error("the catalogue already has taxa; a first-deploy seed would replace keepers' work");
}
await loadCatalogue(db, catalogue);
await pool.end();
console.log(`seeded ${catalogue.taxa.length} taxa and ${catalogue.careGroups.length} care groups`);
