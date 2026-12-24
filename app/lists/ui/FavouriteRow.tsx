// DESIGN.md §12: a favourite, its private note, and which lists hold it.
import { Form } from "react-router";
import { TextLink } from "~/ui/TextLink";
import { NOTE_LENGTH } from "../forms";

type Favourite = { path: string; title: string; note: string; lists: string[] };
type List = { id: string; name: string };

const quiet = "underline decoration-hairline decoration-2 underline-offset-4";

export function FavouriteRow({ favourite, lists }: { favourite: Favourite; lists: readonly List[] }) {
  return (
    <li aria-label={favourite.title} className="border-b border-hairline py-3">
      <TextLink to={favourite.path} className="font-medium">
        {favourite.title}
      </TextLink>
      <Form method="post" className="mt-2 flex flex-wrap items-center gap-2 text-sm">
        <input type="hidden" name="path" value={favourite.path} />
        <input
          name="note"
          defaultValue={favourite.note}
          maxLength={NOTE_LENGTH}
          placeholder="a note only you see"
          aria-label={`note on ${favourite.title}`}
          className="min-w-64 flex-1 rounded-card border border-hairline bg-paper px-2 py-1"
        />
        <button type="submit" name="intent" value="note" className={quiet}>
          save note
        </button>
      </Form>
      {lists.length > 0 ? (
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {lists.map((l) => {
            const inList = favourite.lists.includes(l.id);
            return (
              <Form key={l.id} method="post">
                <input type="hidden" name="id" value={l.id} />
                <input type="hidden" name="path" value={favourite.path} />
                <button type="submit" name="intent" value={inList ? "take" : "put"} className={quiet} aria-pressed={inList}>
                  {inList ? `in ${l.name}` : `add to ${l.name}`}
                </button>
              </Form>
            );
          })}
        </div>
      ) : null}
    </li>
  );
}
