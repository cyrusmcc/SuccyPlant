// What an import was asked to read: every realm, whole realms, or single genera such as plants/delosperma.
import { isRealmSlug, realms } from "~/realms/realms";
import type { RealmSlug } from "~/realms/schema";
import { generaOf } from "~/realms/sections";

/** `whole` realms also have their bare pages, lines and morphs looked up, which walks the entire catalogue. */
export type Chosen = { realm: RealmSlug; genera: readonly string[]; whole: boolean };

export function chosenFrom(asked: readonly string[]): Chosen[] {
  if (asked.length === 0) return realms.map((r) => ({ realm: r.slug, genera: generaOf(r.slug), whole: true }));
  return asked.map((words) => {
    const [realm = "", genus, ...rest] = words.split("/");
    if (!isRealmSlug(realm) || rest.length > 0) throw new Error(`not a realm, or a genus in one: ${words}`);
    if (genus === undefined) return { realm, genera: generaOf(realm), whole: true };
    if (!generaOf(realm).includes(genus)) throw new Error(`${genus} isn't on a shelf of ${realm} in app/realms/sections.ts`);
    return { realm, genera: [genus], whole: false };
  });
}
