// DESIGN.md §13: run on the server, never per page view. --dry-run reads every source and writes nothing.
import { rebuildLinks } from "~/catalogue/links.server";
import { createDb } from "~/db/client.server";
import { requireEnv } from "~/env.server";
import { isRealmSlug, realms } from "~/realms/realms";
import type { RealmSlug } from "~/realms/schema";
import { generaOf } from "~/realms/sections";
import { politeFetch } from "../opendata/fetch";
import { gatherGenus, gatherPhotos } from "../opendata/gather";
import { groupHints, SPECIES_PER_GROUP } from "../opendata/groups";
import { photoFinder } from "../opendata/photos";
import { gatherVariants, variantFiles } from "../opendata/variant-photos";
import { bareSpecies, finishedSpecies, writeImport, writePhotos, writeVariantPhotos } from "../opendata/write";

const dryRun = process.argv.includes("--dry-run");
const asked = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const unknown = asked.filter((a) => !isRealmSlug(a));
if (unknown.length > 0) throw new Error(`not a realm: ${unknown.join(", ")}`);
const chosen = (asked.length > 0 ? asked : realms.map((r) => r.slug)).filter(isRealmSlug);

const get = politeFetch();
const find = photoFinder(get);
const { db, pool } = createDb(requireEnv("DATABASE_URL"));

/** One genus at a time, each saved before the next is read, so a run that stops keeps what it did. */
async function importGenera(realm: RealmSlug): Promise<Set<string>> {
  const done = await finishedSpecies(db, realm);
  const seen = new Set(done);
  if (done.size > 0) console.log(`${realm}: ${done.size} species already have their photos, left alone`);
  for (const name of generaOf(realm)) {
    const genus = await gatherGenus(get, name, groupHints[realm], { limit: SPECIES_PER_GROUP, find, done });
    if (!genus) {
      console.log(`${realm}: gbif has no genus ${name}, skipped`);
      continue;
    }
    for (const s of genus.species) seen.add(s.name);
    const pictured = genus.species.filter((s) => s.photos.length > 0).length;
    const photos = genus.species.reduce((n, s) => n + s.photos.length, 0);
    console.log(`${realm}: ${name}, ${genus.species.length} species to add or fill, ${pictured} with photos, ${photos} photos`);
    if (dryRun) continue;
    const counts = await writeImport(db, realm, [genus]);
    console.log(`${realm}: ${name}, ${counts.created} added, ${counts.filled} filled in, ${counts.unchanged} unchanged, ${counts.skipped} skipped`);
  }
  return seen;
}

/** Pages filed under an old name or a genus nobody listed never turn up above, so they are looked up one by one. */
async function fillBare(realm: RealmSlug, seen: ReadonlySet<string>): Promise<void> {
  const bare = (await bareSpecies(db, realm)).filter((s) => !seen.has(s.name));
  let pictured = 0;
  for (const s of bare) {
    const found = await gatherPhotos(get, s.name, groupHints[realm], find);
    if (found.length > 0) pictured += 1;
    else console.log(`${realm}: no photo anywhere for ${s.name}`);
    if (!dryRun) await writePhotos(db, s.id, found);
  }
  console.log(`${realm}: ${bare.length} other bare pages looked up, ${pictured} with photos`);
}

try {
  for (const realm of chosen) {
    await fillBare(realm, await importGenera(realm));
    const lines = await gatherVariants(get, variantFiles[realm]);
    console.log(`${realm}: ${lines.reduce((n, l) => n + l.photos.length, 0)} photos of lines and morphs`);
    if (!dryRun) console.log(`${realm}: ${await writeVariantPhotos(db, realm, lines)} line and morph photos added`);
  }
} finally {
  if (!dryRun) await rebuildLinks(db);
  await pool.end();
}
