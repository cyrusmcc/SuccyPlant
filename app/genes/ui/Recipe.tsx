// DESIGN.md §5.6: a combination's genes, each a link, so a reader can climb to its parts.
import { genePath } from "~/catalogue/paths";
import { TextLink } from "~/ui/TextLink";

type Part = { slug: string; label: string };

export function Recipe({ realm, taxonSlug, parts }: { realm: string; taxonSlug: string; parts: readonly Part[] }) {
  return (
    <span>
      {parts.map((p, i) => (
        <span key={p.slug}>
          {i > 0 ? " + " : null}
          <TextLink to={genePath(realm, taxonSlug, p.slug)}>{p.label}</TextLink>
        </span>
      ))}
    </span>
  );
}
