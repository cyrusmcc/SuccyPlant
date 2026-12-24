import { describe, expect, it } from "vitest";
import { fieldErrors, signUpForm } from "./forms";

describe("signUpForm", () => {
  it("accepts a keeper's details and trims the name", () => {
    const parsed = signUpForm.parse({ name: " mossandmud ", email: "a@b.co", password: "long enough pw" });
    expect(parsed.name).toBe("mossandmud");
  });

  it("names the first problem with each field", () => {
    const result = signUpForm.safeParse({ name: "a", email: "nope", password: "short" });
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(fieldErrors(result.error)).toEqual({
      name: "a name needs at least 2 characters",
      email: "that doesn't look like an email address",
      password: "a password needs at least 10 characters",
    });
  });
});
