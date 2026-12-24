// DESIGN.md §12: hearting a page. Pages post here through a fetcher; without scripts it lands here.
import { data, redirect } from "react-router";
import { currentKeeper } from "~/auth/auth.server";
import { getDb } from "~/db/client.server";
import { favouriteForm } from "~/lists/forms";
import { pageTitle, setFavourite } from "~/lists/queries.server";
import { notFound } from "~/realms/params";
import { TextLink } from "~/ui/TextLink";
import { unlisted } from "~/ui/titled";
import type { Route } from "./+types/favourite";

export async function action({ request }: Route.ActionArgs) {
  const keeper = await currentKeeper(request);
  if (!keeper) return redirect("/sign-in");
  const parsed = favouriteForm.safeParse(Object.fromEntries(await request.formData()));
  if (!parsed.success) return data({ error: "that isn't a page on nichepedia" }, { status: 400 });
  const db = getDb();
  const title = await pageTitle(db, parsed.data.path);
  if (title === undefined) notFound();
  await setFavourite(db, keeper.id, parsed.data.path, parsed.data.intent === "add");
  return { path: parsed.data.path, title, mine: parsed.data.intent === "add" };
}

export function loader() {
  return redirect("/my/lists");
}

export const meta: Route.MetaFunction = () => unlisted("favourites");

export default function Favourite({ actionData }: Route.ComponentProps) {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      {actionData && "path" in actionData ? (
        <p>
          {actionData.mine ? "kept" : "taken off your favourites"}: <TextLink to={actionData.path}>{actionData.title}</TextLink>
        </p>
      ) : (
        <p>{actionData?.error}</p>
      )}
      <p className="mt-4">
        <TextLink to="/my/lists">your lists</TextLink>
      </p>
    </main>
  );
}
