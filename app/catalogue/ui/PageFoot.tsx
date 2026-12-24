// DESIGN.md §11: keep going, what links here, the realm's indexes and the realm ring, at the foot of every catalogue page.
import { KeepGoing } from "~/explore/ui/KeepGoing";
import { RealmRing } from "~/explore/ui/RealmRing";
import type { TrailEntry } from "~/explore/trail";
import { TextLink } from "~/ui/TextLink";

type Foot = { linksHere: number; nearby: TrailEntry[] };

export function PageFoot({ realm, path, foot }: { realm: string; path: string; foot: Foot }) {
  return (
    <footer className="mt-12 space-y-3 border-t border-hairline pt-4">
      <KeepGoing nearby={foot.nearby} />
      <nav aria-label="more pages" className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs">
        {foot.linksHere > 0 ? (
          <TextLink to={`/what-links-here?to=${encodeURIComponent(path)}`}>what links here ({foot.linksHere})</TextLink>
        ) : null}
        <TextLink to={`/${realm}/a-to-z`}>everything, a to z</TextLink>
        <TextLink to={`/${realm}/newest`}>newest pages</TextLink>
      </nav>
      <RealmRing realm={realm} />
    </footer>
  );
}
