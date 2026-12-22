// DESIGN.md §2.3: inside a realm, only that realm; its accent colours everything below.
import { Outlet } from "react-router";
import { RecordVisit } from "~/explore/ui/RecordVisit";
import { realmFrom } from "~/realms/params";
import type { Route } from "./+types/layout";

export function loader({ params }: Route.LoaderArgs) {
  return { realm: realmFrom(params).slug };
}

export default function RealmLayout({ loaderData }: Route.ComponentProps) {
  return (
    <div data-realm={loaderData.realm}>
      <Outlet />
      <RecordVisit />
    </div>
  );
}
