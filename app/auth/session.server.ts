import { redirect } from "react-router";

/** Passes Better Auth's cookies on with a redirect, so a sign-in or sign-out takes effect. */
export function redirectWithCookies(to: string, from: Response) {
  const headers = new Headers();
  for (const cookie of from.headers.getSetCookie()) headers.append("set-cookie", cookie);
  return redirect(to, { headers });
}

export async function authErrorCode(response: Response): Promise<string | undefined> {
  const body: unknown = await response.json().catch(() => undefined);
  if (typeof body === "object" && body !== null && "code" in body && typeof body.code === "string") return body.code;
  return undefined;
}
