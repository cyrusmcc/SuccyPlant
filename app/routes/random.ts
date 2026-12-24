// DESIGN.md §11: random page from the header, for a reader who isn't in a realm.
import { redirect } from "react-router";
import { getDb } from "~/db/client.server";
import { randomPage } from "~/explore/explore.server";

export async function loader() {
  return redirect((await randomPage(getDb())) ?? "/", { headers: { "Cache-Control": "no-store" } });
}
