import type { Segment } from "~/catalogue/linkify";
import { TextLink } from "~/ui/TextLink";

export function LinkedText({ segments }: { segments: readonly Segment[] }) {
  return (
    <>
      {segments.map((s, i) =>
        s.to ? (
          <TextLink key={i} to={s.to}>
            {s.text}
          </TextLink>
        ) : (
          <span key={i}>{s.text}</span>
        ),
      )}
    </>
  );
}
