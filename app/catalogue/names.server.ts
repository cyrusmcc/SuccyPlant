import { asc, inArray } from "drizzle-orm";
import type { Db } from "~/db/client.server";
import { hobbyNames } from "./schema";

/** The hobby names of each taxon or variant, best known first. */
export async function namesFor(db: Db, column: "taxonId" | "variantId", ids: number[]): Promise<Map<number, string[]>> {
  const byId = new Map<number, string[]>();
  if (ids.length === 0) return byId;
  const rows = await db
    .select({ name: hobbyNames.name, taxonId: hobbyNames.taxonId, variantId: hobbyNames.variantId })
    .from(hobbyNames)
    .where(inArray(hobbyNames[column], ids))
    .orderBy(asc(hobbyNames.id));
  for (const row of rows) {
    const id = row[column];
    if (id === null) continue;
    byId.set(id, [...(byId.get(id) ?? []), row.name]);
  }
  return byId;
}
