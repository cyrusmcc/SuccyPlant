// DESIGN.md §11: see also, one row per kind of relation, photos first.
import type { Shelf as ShelfData } from "~/catalogue/shelf";
import { TextLink } from "~/ui/TextLink";
import { Cover } from "./Photo";
import { Box } from "~/ui/Box";

export function SeeAlso({ shelves }: { shelves: readonly ShelfData[] }) {
  if (shelves.length === 0) return null;
  return (
    <Box title="see also" className="mt-5">
      {shelves.map((shelf) => (
        <section key={shelf.title} aria-label={shelf.title} className="mt-6 first:mt-0">
          <h3 className="font-medium">{shelf.title}</h3>
          <ul className="mt-2 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {shelf.items.map((item) => (
              <li key={item.to} >
                <Cover photo={item.photo} />
                <TextLink to={item.to} className="mt-2 block font-medium">
                  {item.name}
                </TextLink>
                <span className="text-sm italic text-muted">{item.sub}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </Box>
  );
}
