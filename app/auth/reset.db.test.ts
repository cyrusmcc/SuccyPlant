import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { openTestDb } from "~/db/testing";
import { postToAuth } from "./request.server";
import { user } from "./schema";

const handle = await openTestDb();
afterAll(() => handle?.close());

describe.runIf(handle)("a forgotten password", () => {
  if (!handle) return;
  const email = "forgetful@example.com";
  const page = new Request("http://localhost:5275/forgot-password", { headers: { origin: "http://localhost:5275" } });
  const mails: string[] = [];

  beforeAll(async () => {
    vi.stubEnv("DATABASE_URL", process.env["TEST_DATABASE_URL"] ?? "");
    vi.stubEnv("BETTER_AUTH_URL", "http://localhost:5275");
    vi.stubEnv("BETTER_AUTH_SECRET", "only for this test, and long enough to be one");
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("MAIL_FROM", "hello@example.com");
    vi.stubGlobal("fetch", (_url: string, init: { body: string }) => {
      mails.push(init.body);
      return Promise.resolve(Response.json({ id: "1" }));
    });
    await handle.db.delete(user).where(eq(user.email, email));
  });
  afterAll(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  const signIn = async (password: string) => (await postToAuth(page, "/sign-in/email", { email, password })).ok;

  it("is replaced through the emailed link, which works once", async () => {
    expect((await postToAuth(page, "/sign-up/email", { name: "ana", email, password: "the first password" })).ok).toBe(true);
    await postToAuth(page, "/request-password-reset", { email });
    const token = /reset-password\?token=([\w-]+)/.exec(mails[0] ?? "")?.[1];
    expect(token).toBeDefined();

    expect((await postToAuth(page, "/reset-password", { token, newPassword: "the second password" })).ok).toBe(true);
    expect(await signIn("the first password")).toBe(false);
    expect(await signIn("the second password")).toBe(true);
    expect((await postToAuth(page, "/reset-password", { token, newPassword: "a third password" })).ok).toBe(false);
  });

  it("sends nothing for an email with no account, and answers the same", async () => {
    const before = mails.length;
    expect((await postToAuth(page, "/request-password-reset", { email: "nobody@example.com" })).ok).toBe(true);
    expect(mails).toHaveLength(before);
  });
});
