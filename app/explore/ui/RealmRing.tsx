// DESIGN.md §11: the realm ring, the one way realms point at each other besides shared tanks.
import { TextLink } from "~/ui/TextLink";
import { ringAround } from "../ring";

export function RealmRing({ realm }: { realm: string }) {
  const ring = ringAround(realm);
  if (!ring) return null;
  return (
    <nav aria-label="realm ring" className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs">
      <span data-realm={ring.previous.slug}>
        back to <TextLink to={`/${ring.previous.slug}`}>{ring.previous.brand}</TextLink>
      </span>
      <TextLink to={`/${realm}/random`}>a random page</TextLink>
      <span data-realm={ring.next.slug}>
        on to <TextLink to={`/${ring.next.slug}`}>{ring.next.brand}</TextLink>
      </span>
    </nav>
  );
}
