import { rebuildLinks } from "~/catalogue/links.server";
import { createDb } from "~/db/client.server";
import { requireEnv } from "~/env.server";

// Links are derived from the catalogue and the linking rules in the code, so every start rebuilds
// them: a deploy that changes the rules never serves links made by the old ones.
const { db, pool } = createDb(requireEnv("DATABASE_URL"));
const count = await rebuildLinks(db);
await pool.end();
console.log(`rebuilt ${count} page links`);
