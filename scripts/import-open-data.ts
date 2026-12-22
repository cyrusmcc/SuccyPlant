// DESIGN.md §13: run on the server, never per page view. --dry-run reads every source and writes nothing.
import { createDb } from "~/db/client.server";
import { requireEnv } from "~/env.server";
import { isRealmSlug } from "~/realms/realms";
import { politeFetch } from "../opendata/fetch";
import { gatherGenus, type ImportedGenus } from "../opendata/gather";
import { groupHints, hobbyGroups, SPECIES_PER_GROUP } from "../opendata/groups";
import { writeImport } from "../opendata/write";

const dryRun = process.argv.includes("--dry-run");
const asked = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const unknown = asked.filter((a) => !isRealmSlug(a));
if (unknown.length > 0) throw new Error(`not a realm: ${unknown.join(", ")}`);
const realms = (asked.length > 0 ? asked : Object.keys(hobbyGroups)).filter(isRealmSlug);

const get = politeFetch();
const { db, pool } = createDb(requireEnv("DATABASE_URL"));
try {
  for (const realm of realms) {
    const genera: ImportedGenus[] = [];
    for (const name of hobbyGroups[realm]) {
      const genus = await gatherGenus(get, name, groupHints[realm], SPECIES_PER_GROUP);
      if (!genus) console.log(`${realm}: gbif has no genus ${name}, skipped`);
      else {
        genera.push(genus);
        const photos = genus.species.filter((s) => s.photo).length;
        console.log(`${realm}: ${name}, ${genus.species.length} species with an article, ${photos} with a photo`);
      }
    }
    if (dryRun) continue;
    const counts = await writeImport(db, realm, genera);
    console.log(`${realm}: ${counts.created} added, ${counts.filled} filled in, ${counts.unchanged} unchanged, ${counts.skipped} skipped`);
  }
} finally {
  await pool.end();
}
