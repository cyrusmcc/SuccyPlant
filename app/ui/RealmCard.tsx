import { Link } from "react-router";
import type { Realm } from "~/realms/schema";

export function RealmCard({ realm }: { realm: Realm }) {
  return (
    <Link
      to={`/${realm.slug}`}
      data-realm={realm.slug}
      className="group block rounded-card border-2 border-ink bg-card p-5 no-underline transition-transform hover:-translate-y-0.5"
    >
      <span aria-hidden className="block h-2 w-12 rounded-pill bg-accent" />
      <span className="mt-3 block font-hand text-4xl leading-none">{realm.brand}</span>
      <span className="mt-2 block text-sm text-muted">{realm.tagline}</span>
    </Link>
  );
}
