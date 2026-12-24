// DESIGN.md §12: a keeper's favourites and lists, all private unless a list is shared.
import { data, Form, redirect } from "react-router";
import { currentKeeper } from "~/auth/auth.server";
import { fieldErrors } from "~/auth/forms";
import { getDb } from "~/db/client.server";
import { listsForm } from "~/lists/forms";
import { changeLists, myLists } from "~/lists/queries.server";
import { FavouriteRow } from "~/lists/ui/FavouriteRow";
import { ListRow } from "~/lists/ui/ListRow";
import { Button } from "~/ui/Button";
import { Box } from "~/ui/Box";
import { unlisted } from "~/ui/titled";
import type { Route } from "./+types/my-lists";

export async function loader({ request }: Route.LoaderArgs) {
  const keeper = await currentKeeper(request);
  if (!keeper) return redirect("/sign-in");
  return myLists(getDb(), keeper.id);
}

export async function action({ request }: Route.ActionArgs) {
  const keeper = await currentKeeper(request);
  if (!keeper) return redirect("/sign-in");
  const parsed = listsForm.safeParse(Object.fromEntries(await request.formData()));
  if (!parsed.success) return data({ errors: fieldErrors(parsed.error) }, { status: 400 });
  const done = await changeLists(getDb(), keeper.id, parsed.data);
  return done ? { errors: {} } : data({ errors: { form: "that isn't yours to change." } }, { status: 403 });
}

export const meta: Route.MetaFunction = () => unlisted("your lists");

export default function MyLists({ loaderData, actionData }: Route.ComponentProps) {
  const { favourites, lists } = loaderData;
  const errors: Partial<Record<string, string>> = actionData?.errors ?? {};
  const problem = errors["form"] ?? errors["name"] ?? errors["note"] ?? errors["intent"];
  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <h1>your lists</h1>
      <p className="mt-2 text-muted">lists are private until you share one. notes are only ever yours.</p>
      {problem ? (
        <p role="alert" className="mt-4 text-bad">
          {problem}
        </p>
      ) : null}

      <Box title="lists" className="mt-8">
        <ul className="space-y-3">
          {lists.map((l) => (
            <ListRow key={l.id} list={l} />
          ))}
        </ul>
        <Form method="post" className="mt-4 flex flex-wrap items-center gap-3">
          <input
            name="name"
            aria-label="new list name"
            placeholder="a new list, like wishlist"
            className="border border-ink bg-card px-3 py-2"
          />
          <Button type="submit" name="intent" value="create">
            make a list
          </Button>
        </Form>
      </Box>

      <Box title="favourites" className="mt-5">
        {favourites.length === 0 ? (
          <p className="mt-2 text-muted">nothing kept yet. keep a page as a favourite from the page itself.</p>
        ) : null}
        <ul className="mt-2">
          {favourites.map((f) => (
            <FavouriteRow key={f.path} favourite={f} lists={lists} />
          ))}
        </ul>
      </Box>
    </main>
  );
}
