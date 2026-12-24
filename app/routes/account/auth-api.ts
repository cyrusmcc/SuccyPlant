import { getAuth } from "~/auth/auth.server";
import type { Route } from "./+types/auth-api";

export function loader({ request }: Route.LoaderArgs) {
  return getAuth().handler(request);
}

export function action({ request }: Route.ActionArgs) {
  return getAuth().handler(request);
}
