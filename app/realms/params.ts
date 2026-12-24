import { data } from "react-router";
import { getRealm } from "./realms";
import type { Realm } from "./schema";

/** The realm a URL names, or a 404 for anything else. */
export function realmFrom(params: { realm?: string }): Realm {
  const realm = params.realm === undefined ? undefined : getRealm(params.realm);
  if (!realm) throw data(null, { status: 404 });
  return realm;
}

export function notFound(): never {
  throw data(null, { status: 404 });
}
