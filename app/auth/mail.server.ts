// DESIGN.md §14: the one email nichepedia sends, a link to choose a new password.
import { requireEnv } from "~/env.server";

/** Mail is optional: without a key the site runs and simply doesn't offer password resets. */
export const canSendMail = () => Boolean(process.env["RESEND_API_KEY"] && process.env["MAIL_FROM"]);

export async function sendResetMail(to: string, token: string, send: typeof fetch = fetch): Promise<void> {
  const link = new URL("/reset-password", requireEnv("BETTER_AUTH_URL"));
  link.searchParams.set("token", token);
  const response = await send("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${requireEnv("RESEND_API_KEY")}`, "content-type": "application/json" },
    body: JSON.stringify({
      from: requireEnv("MAIL_FROM"),
      to,
      subject: "choose a new nichepedia password",
      text: `Someone asked for a new password for this email on nichepedia.\n\nChoose one here within the hour:\n${link.href}\n\nIf that wasn't you, ignore this and nothing changes.\n`,
    }),
  });
  if (!response.ok) throw new Error(`the mail provider answered ${response.status}`);
}
