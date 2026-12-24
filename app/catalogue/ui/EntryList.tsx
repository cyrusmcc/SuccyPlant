import type { IndexEntry } from "~/catalogue/indexes";
import { TextLink } from "~/ui/TextLink";

export function EntryList({ entries }: { entries: readonly Pick<IndexEntry, "name" | "sub" | "to">[] }) {
  return (
    <ul className="mt-2 columns-1 gap-8 sm:columns-2 lg:columns-3">
      {entries.map((e) => (
        <li key={e.to} className="break-inside-avoid py-1">
          <TextLink to={e.to}>{e.name}</TextLink>
          <span className="ml-2 text-sm italic text-muted">{e.sub}</span>
        </li>
      ))}
    </ul>
  );
}
