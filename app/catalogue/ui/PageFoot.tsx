// DESIGN.md §11: what links here, and the realm's indexes, at the foot of every catalogue page.
import { TextLink } from "~/ui/TextLink";

export function PageFoot({ realm, path, linksHere }: { realm: string; path: string; linksHere: number }) {
  return (
    <footer className="mt-12 flex flex-wrap gap-x-5 gap-y-2 border-t border-hairline pt-4 font-mono text-xs">
      {linksHere > 0 ? (
        <TextLink to={`/what-links-here?to=${encodeURIComponent(path)}`}>what links here ({linksHere})</TextLink>
      ) : null}
      <TextLink to={`/${realm}/a-to-z`}>everything, a to z</TextLink>
      <TextLink to={`/${realm}/newest`}>newest pages</TextLink>
    </footer>
  );
}
