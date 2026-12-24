// DESIGN.md §13: run on the server, never per page view. --dry-run reads every source and writes nothing.
import { createDb } from "~/db/client.server";
import { requireEnv } from "~/env.server";
import { isRealmSlug } from "~/realms/realms";
import { politeFetch } from "../opendata/fetch";
import { gatherGenus, type ImportedGenus } from "../opendata/gather";
import { groupHints, hobbyGroups, SPECIES_PER_GROUP } from "../opendata/groups";
import { gatherVariants, variantFiles } from "../opendata/variant-photos";
import { writeImport, writeVariantPhotos } from "../opendata/write";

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
        const pictured = genus.species.filter((s) => s.photos.length > 0).length;
        const photos = genus.species.reduce((n, s) => n + s.photos.length, 0);
        console.log(`${realm}: ${name}, ${genus.species.length} species with an article, ${pictured} with photos, ${photos} photos`);
      }
    }
    const lines = await gatherVariants(get, variantFiles[realm]);
    console.log(`${realm}: ${lines.reduce((n, l) => n + l.photos.length, 0)} photos of lines and morphs`);
    if (dryRun) continue;
    const counts = await writeImport(db, realm, genera);
    console.log(`${realm}: ${counts.created} added, ${counts.filled} filled in, ${counts.unchanged} unchanged, ${counts.skipped} skipped`);
    console.log(`${realm}: ${await writeVariantPhotos(db, realm, lines)} line and morph photos added`);
  }
} finally {
  await pool.end();
}
