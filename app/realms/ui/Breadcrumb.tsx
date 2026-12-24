// DESIGN.md §2.3: the way back up, starting from the realm in its own colour.
import { Link } from "react-router";
import type { Realm } from "~/realms/schema";
import { TextLink } from "~/ui/TextLink";

type Props = { realm: Realm; above?: readonly { name: string; to: string }[] };

export function Breadcrumb({ realm, above = [] }: Props) {
  return (
    <nav aria-label="breadcrumb" className="mb-4 flex flex-wrap items-center gap-2 text-sm text-muted">
      <Link to={`/${realm.slug}`} className="border border-ink bg-accent px-2 py-0.5 text-ink">
        {realm.name}
      </Link>
      {above.map((a) => (
        <span key={a.to}>
          / <TextLink to={a.to}>{a.name}</TextLink>
        </span>
      ))}
    </nav>
  );
}
