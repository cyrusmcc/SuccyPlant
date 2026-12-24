// Before the browser tests: adds the importer's sample genus to the freshly seeded test catalogue, so
// the specs can see an imported page as a reader would.
import { rebuildLinks } from "~/catalogue/links.server";
import { createDb } from "~/db/client.server";
import { requireEnv } from "~/env.server";
import { sampleFetch } from "../opendata/fixtures/caridina";
import { gatherGenus } from "../opendata/gather";
import { photoFinder } from "../opendata/photos";
import { writeImport } from "../opendata/write";

const { db, pool } = createDb(requireEnv("DATABASE_URL"));
const genus = await gatherGenus(sampleFetch, "caridina", { kingdom: "Animalia", class: "Malacostraca" }, { limit: 300, find: photoFinder(sampleFetch) });
if (!genus) throw new Error("the sample genus did not gather");
await writeImport(db, "shrimp", [genus]);
await rebuildLinks(db);
await pool.end();
