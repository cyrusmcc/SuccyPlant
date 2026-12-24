// DESIGN.md §11: random page, scoped to the realm the reader is in.
import { redirect } from "react-router";
import { getDb } from "~/db/client.server";
import { randomPage } from "~/explore/explore.server";
import { realmFrom } from "~/realms/params";
import type { Route } from "./+types/random";

export async function loader({ params }: Route.LoaderArgs) {
  const realm = realmFrom(params);
  const to = (await randomPage(getDb(), realm.slug)) ?? `/${realm.slug}`;
  return redirect(to, { headers: { "Cache-Control": "no-store" } });
}
