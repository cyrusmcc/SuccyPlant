import { requireEnv } from "~/env.server";
import { getAuth } from "./auth.server";

/**
 * Posts to one of Better Auth's own endpoints without leaving the process. Calling `auth.api`
 * directly skips its rate limiter, which is what stops somebody guessing passwords through our forms.
 */
export function postToAuth(request: Request, path: string, body: Record<string, unknown>): Promise<Response> {
  const headers = new Headers(request.headers);
  headers.delete("content-length");
  headers.delete("transfer-encoding");
  headers.set("content-type", "application/json");
  const url = new URL(`/api/auth${path}`, requireEnv("BETTER_AUTH_URL"));
  return getAuth().handler(new Request(url, { method: "POST", headers, body: JSON.stringify(body) }));
}

export const TOO_MANY_TRIES = "that's a lot of tries. wait a minute, then try again.";
