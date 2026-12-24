// A summary quoted from elsewhere shows where it came from; CC BY-SA text requires it.
import type { Segment } from "~/catalogue/linkify";
import { LinkedText } from "./LinkedText";

export function Summary({ segments, source }: { segments: readonly Segment[]; source: string | null }) {
  if (segments.every((s) => s.text === "")) return null;
  return (
    <div className="mt-4 max-w-2xl">
      <p>
        <LinkedText segments={segments} />
      </p>
      {source ? <p className="mt-1 text-xs text-muted">text from {source}</p> : null}
    </div>
  );
}
