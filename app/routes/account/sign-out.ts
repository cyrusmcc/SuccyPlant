import { redirect } from "react-router";
import { getAuth } from "~/auth/auth.server";
import { redirectWithCookies } from "~/auth/session.server";
import type { Route } from "./+types/sign-out";

export async function action({ request }: Route.ActionArgs) {
  const response = await getAuth().api.signOut({ headers: request.headers, asResponse: true });
  return redirectWithCookies("/", response);
}

export function loader() {
  return redirect("/");
}
