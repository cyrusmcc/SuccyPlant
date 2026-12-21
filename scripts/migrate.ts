import { migrate } from "drizzle-orm/node-postgres/migrator";
import { createDb } from "~/db/client.server";
import { requireEnv } from "~/env.server";

const url = requireEnv("DATABASE_URL");

const { db, pool } = createDb(url);
await migrate(db, { migrationsFolder: "drizzle" });
await pool.end();
console.log("migrations applied");
