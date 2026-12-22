// DESIGN.md §11: the realm ring, the realms in a loop like an old webring.
import { realms } from "~/realms/realms";
import type { Realm } from "~/realms/schema";

export function ringAround(slug: string): { previous: Realm; next: Realm } | undefined {
  const i = realms.findIndex((r) => r.slug === slug);
  const previous = realms[(i - 1 + realms.length) % realms.length];
  const next = realms[(i + 1) % realms.length];
  return i === -1 || !previous || !next ? undefined : { previous, next };
}
