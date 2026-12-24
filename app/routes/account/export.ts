// DESIGN.md §14: a keeper's own data as a file.
import { redirect } from "react-router";
import { currentKeeper } from "~/auth/auth.server";
import { getDb } from "~/db/client.server";
import { myLists } from "~/lists/queries.server";
import type { Route } from "./+types/export";

export async function loader({ request }: Route.LoaderArgs) {
  const keeper = await currentKeeper(request);
  if (!keeper) return redirect("/sign-in");
  const { favourites, lists } = await myLists(getDb(), keeper.id);
  const names = new Map(lists.map((l) => [l.id, l.name]));
  const file = {
    name: keeper.name,
    email: keeper.email,
    lists: lists.map((l) => ({ name: l.name, shared: l.shared })),
    favourites: favourites.map((f) => ({ page: f.path, title: f.title, note: f.note, lists: f.lists.map((id) => names.get(id)) })),
  };
  return new Response(JSON.stringify(file, null, 2), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": 'attachment; filename="nichepedia.json"',
      "cache-control": "private, no-store",
    },
  });
}
