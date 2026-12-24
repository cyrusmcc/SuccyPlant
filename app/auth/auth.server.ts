import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { getDb } from "~/db/client.server";
import { requireEnv } from "~/env.server";
import { canSendMail, sendResetMail } from "./mail.server";
import * as schema from "./schema";

function createAuth() {
  return betterAuth({
    secret: requireEnv("BETTER_AUTH_SECRET"),
    baseURL: requireEnv("BETTER_AUTH_URL"),
    database: drizzleAdapter(getDb(), { provider: "pg", schema }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 10,
      revokeSessionsOnPasswordReset: true,
      ...(canSendMail() ? { sendResetPassword: ({ user, token }) => sendResetMail(user.email, token) } : {}),
    },
    user: { deleteUser: { enabled: true } },
    rateLimit: { customRules: { "/delete-user": { window: 10, max: 3 }, "/reset-password": { window: 10, max: 3 } } },
    telemetry: { enabled: false },
  });
}

let shared: ReturnType<typeof createAuth> | undefined;

/** Built on first use, like the pool, so pages that never touch accounts need no secrets. */
export function getAuth() {
  shared ??= createAuth();
  return shared;
}

export async function currentKeeper(request: Request) {
  const result = await getAuth().api.getSession({ headers: request.headers });
  return result ? { id: result.user.id, name: result.user.name, email: result.user.email } : null;
}
