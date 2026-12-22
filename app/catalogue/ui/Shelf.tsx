// DESIGN.md §11: see also, one row per kind of relation, photos first.
import type { Shelf as ShelfData } from "~/catalogue/shelf";
import { PhotoSlot } from "~/ui/PhotoSlot";
import { TextLink } from "~/ui/TextLink";

export function SeeAlso({ shelves }: { shelves: readonly ShelfData[] }) {
  if (shelves.length === 0) return null;
  return (
    <section aria-labelledby="see-also" className="mt-12 border-t-2 border-ink pt-6">
      <h2 id="see-also" className="font-hand text-5xl">
        see also
      </h2>
      {shelves.map((shelf) => (
        <section key={shelf.title} aria-label={shelf.title} className="mt-5">
          <h3 className="font-medium">{shelf.title}</h3>
          <ul className="mt-2 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {shelf.items.map((item) => (
              <li key={item.to} className="rounded-card border border-hairline bg-card p-2">
                <PhotoSlot label="no photo yet" />
                <TextLink to={item.to} className="mt-2 block font-medium">
                  {item.name}
                </TextLink>
                <span className="text-sm italic text-muted">{item.sub}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </section>
  );
}
