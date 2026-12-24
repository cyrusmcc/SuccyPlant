import { afterEach, describe, expect, it, vi } from "vitest";
import { canSendMail, sendResetMail } from "./mail.server";

afterEach(() => {
  vi.unstubAllEnvs();
});

function configured() {
  vi.stubEnv("RESEND_API_KEY", "re_test");
  vi.stubEnv("MAIL_FROM", "nichepedia <hello@example.com>");
  vi.stubEnv("BETTER_AUTH_URL", "https://wiki.example.com");
}

describe("reset mail", () => {
  it("is off until both the key and the sender are set", () => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("MAIL_FROM", "");
    expect(canSendMail()).toBe(false);
    configured();
    expect(canSendMail()).toBe(true);
  });

  it("sends a link on the site's own address to the person who asked", async () => {
    configured();
    let sent = "";
    await sendResetMail("ana@example.com", "abc123", (_url, init) => {
      if (typeof init?.body === "string") sent = init.body;
      return Promise.resolve(Response.json({ id: "1" }));
    });
    const mail = JSON.parse(sent) as { to: string; from: string; text: string };
    expect(mail).toMatchObject({ to: "ana@example.com", from: "nichepedia <hello@example.com>" });
    expect(mail.text).toContain("https://wiki.example.com/reset-password?token=abc123");
  });

  it("fails loudly when the provider refuses", async () => {
    configured();
    await expect(sendResetMail("ana@example.com", "t", () => Promise.resolve(new Response("", { status: 403 })))).rejects.toThrow("403");
  });
});
