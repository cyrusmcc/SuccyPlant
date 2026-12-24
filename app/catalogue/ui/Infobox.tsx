// STYLE.md §1: the box at the top right of a page, its best photo over the short facts.
import type { ReactNode } from "react";
import type { Photo as PhotoData } from "../schema";
import { Photo } from "./Photo";

type Props = { title: string; photo: PhotoData | undefined; alt: string; facts?: readonly { name: string; value: ReactNode }[] };

export function Infobox({ title, photo, alt, facts = [] }: Props) {
  return (
    <aside aria-label="at a glance" className="self-start border border-ink bg-card md:col-start-2 md:row-span-2 md:row-start-1">
      <p className="border-b border-ink bg-accent px-3 py-1.5 font-semibold">{title}</p>
      <div className="p-3">
        <Photo photo={photo} alt={alt} />
        {facts.length > 0 ? (
          <dl className="mt-3 text-sm">
            {facts.map((f) => (
              <div key={f.name} className="grid grid-cols-[7rem_1fr] gap-2 border-t border-rule py-2">
                <dt className="text-muted">{f.name}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
    </aside>
  );
}
