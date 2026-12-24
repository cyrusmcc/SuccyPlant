// DESIGN.md §11: one page a hop or two away that the reader hasn't been to on this visit.
import { TextLink } from "~/ui/TextLink";
import { pickUnseen, type TrailEntry } from "../trail";
import { useTrail } from "../trail-store";

export function KeepGoing({ nearby }: { nearby: readonly TrailEntry[] }) {
  const next = pickUnseen(nearby, useTrail());
  if (!next) return null;
  return (
    <p className="font-mono text-xs">
      keep going: <TextLink to={next.path}>{next.title}</TextLink>
    </p>
  );
}
