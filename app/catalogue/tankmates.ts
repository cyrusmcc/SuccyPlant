// DESIGN.md §6: verdicts are read from the subject's side.
import { getRealm } from "~/realms/realms";
import type { RealmSlug } from "~/realms/schema";

export type Verdict = "safe" | "adults_only" | "eats";

export const verdictLabel: Record<Verdict, string> = {
  safe: "safe",
  adults_only: "safe with adults only",
  eats: "eats them",
};

/** "which fish are safe with shrimp?" for every pair of realms the verdicts connect. */
export function tankmateQuestions(rows: readonly { subject: { realm: RealmSlug }; companion: { realm: RealmSlug } }[]): string[] {
  const pairs = new Set(rows.map((r) => `${r.companion.realm}|${r.subject.realm}`));
  return [...pairs].map((pair) => {
    const [companion, subject] = pair.split("|");
    const name = (slug: string | undefined) => (slug === undefined ? "" : (getRealm(slug)?.name ?? slug));
    return `which ${name(companion)} are safe with ${name(subject)}?`;
  });
}
