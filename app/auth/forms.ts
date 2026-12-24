import { z } from "zod";

const newPassword = z.string().min(10, "a password needs at least 10 characters").max(128, "keep the password under 128 characters");

export const signUpForm = z.object({
  name: z.string().trim().min(2, "a name needs at least 2 characters").max(40, "keep the name under 40 characters"),
  email: z.email("that doesn't look like an email address"),
  password: newPassword,
});

export const signInForm = z.object({
  email: z.email("that doesn't look like an email address"),
  password: z.string().min(1, "enter your password"),
});

export const forgotForm = z.object({ email: z.email("that doesn't look like an email address") });

export const resetForm = z.object({ token: z.string().min(1), password: newPassword });

export const accountForm = z.discriminatedUnion("intent", [
  z.object({ intent: z.literal("password"), currentPassword: z.string().min(1, "enter the password you use now"), newPassword }),
  z.object({ intent: z.literal("delete"), password: z.string().min(1, "enter your password to delete the account") }),
]);

export type FieldErrors = Partial<Record<string, string>>;

/** The first problem with each field, keyed by field name. */
export function fieldErrors(error: z.ZodError): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    errors[key] ??= issue.message;
  }
  return errors;
}

/** A submitted text field, or "" when it is missing or a file. */
export function textField(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
}
