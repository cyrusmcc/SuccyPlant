// DESIGN.md §12: keep a page as a favourite, and see how many keepers have.
import { useFetcher } from "react-router";
import { Button } from "~/ui/Button";
import { TextLink } from "~/ui/TextLink";

type State = { signedIn: boolean; mine: boolean; keepers: number; sharedLists: { id: string; name: string }[] };

export function Heart({ path, state }: { path: string; state: State }) {
  const fetcher = useFetcher();
  const pending = fetcher.formData?.get("intent");
  const mine = pending === undefined || pending === null ? state.mine : pending === "add";
  const others = state.keepers - (state.mine ? 1 : 0);
  const keepers = others + (mine ? 1 : 0);
  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
      {state.signedIn ? (
        <fetcher.Form method="post" action="/favourite">
          <input type="hidden" name="path" value={path} />
          <input type="hidden" name="intent" value={mine ? "remove" : "add"} />
          <Button type="submit" aria-pressed={mine} aria-busy={fetcher.state !== "idle"} className={mine ? "" : "bg-card"}>
            {mine ? "one of your favourites" : "keep as a favourite"}
          </Button>
        </fetcher.Form>
      ) : (
        <TextLink to="/sign-in">sign in to keep favourites</TextLink>
      )}
      {keepers > 0 ? (
        <span className="text-muted">
          {keepers === 1 ? "1 keeper has" : `${keepers} keepers have`} this as a favourite
        </span>
      ) : null}
      {state.sharedLists.length > 0 ? (
        <span className="text-muted">
          in shared lists:{" "}
          {state.sharedLists.map((l, i) => (
            <span key={l.id}>
              {i > 0 ? ", " : null}
              <TextLink to={`/lists/${l.id}`}>{l.name}</TextLink>
            </span>
          ))}
        </span>
      ) : null}
    </div>
  );
}
