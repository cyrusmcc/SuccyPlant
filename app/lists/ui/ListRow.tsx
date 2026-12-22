// DESIGN.md §12: one of the keeper's lists, with its sharing and its name.
import { Form } from "react-router";
import { TextLink } from "~/ui/TextLink";

type List = { id: string; name: string; shared: boolean; size: number };

const quiet = "underline decoration-hairline decoration-2 underline-offset-4";

export function ListRow({ list }: { list: List }) {
  return (
    <li className="rounded-card border border-hairline bg-card p-4">
      <p>
        <TextLink to={`/lists/${list.id}`} className="font-medium">
          {list.name}
        </TextLink>{" "}
        <span className="text-sm text-muted">
          {list.size === 1 ? "1 page" : `${list.size} pages`}, {list.shared ? "shared" : "private"}
        </span>
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <Form method="post">
          <input type="hidden" name="id" value={list.id} />
          <button type="submit" name="intent" value={list.shared ? "unshare" : "share"} className={quiet}>
            {list.shared ? `make ${list.name} private` : `share ${list.name}`}
          </button>
        </Form>
        <Form method="post" className="flex items-center gap-2">
          <input type="hidden" name="id" value={list.id} />
          <input
            name="name"
            defaultValue={list.name}
            aria-label={`new name for ${list.name}`}
            className="rounded-card border border-hairline bg-paper px-2 py-1"
          />
          <button type="submit" name="intent" value="rename" className={quiet}>
            rename
          </button>
        </Form>
        <Form method="post">
          <input type="hidden" name="id" value={list.id} />
          <button type="submit" name="intent" value="delete" className={quiet}>
            delete {list.name}
          </button>
        </Form>
      </div>
    </li>
  );
}
