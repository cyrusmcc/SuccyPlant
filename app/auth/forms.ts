import { z } from "zod";

export const signUpForm = z.object({
  name: z.string().trim().min(2, "a name needs at least 2 characters").max(40, "keep the name under 40 characters"),
  email: z.email("that doesn't look like an email address"),
  password: z.string().min(10, "a password needs at least 10 characters").max(128),
});

export const signInForm = z.object({
  email: z.email("that doesn't look like an email address"),
  password: z.string().min(1, "enter your password"),
});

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
