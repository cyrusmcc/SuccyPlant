// DESIGN.md §11: the trail strip under the header. The home page has its own box for it.
import { useLocation } from "react-router";
import { TextLink } from "~/ui/TextLink";
import { useTrail } from "../trail-store";

export function Trail() {
  const trail = useTrail();
  const { pathname } = useLocation();
  if (trail.length < 2 || pathname === "/") return null;
  return (
    <nav aria-label="your trail" className="border-b border-hairline bg-card">
      <ol className="mx-auto flex max-w-6xl flex-wrap gap-x-4 gap-y-1 px-6 py-2 text-sm text-muted">
        {trail.map((e) => (
          <li key={e.path}>
            {e.path === pathname ? (
              <span aria-current="page" className="text-ink">{e.title}</span>
            ) : (
              <TextLink to={e.path}>{e.title}</TextLink>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
