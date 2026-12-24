// DESIGN.md §14: asking for a link to choose a new password.
import { data, Form } from "react-router";
import { fieldErrors, forgotForm } from "~/auth/forms";
import { canSendMail } from "~/auth/mail.server";
import { postToAuth, TOO_MANY_TRIES } from "~/auth/request.server";
import { notFound } from "~/realms/params";
import { Button } from "~/ui/Button";
import { Field } from "~/ui/Field";
import { unlisted } from "~/ui/titled";
import type { Route } from "./+types/forgot-password";

export function loader() {
  if (!canSendMail()) notFound();
  return null;
}

export async function action({ request }: Route.ActionArgs) {
  if (!canSendMail()) notFound();
  const parsed = forgotForm.safeParse(Object.fromEntries(await request.formData()));
  if (!parsed.success) return data({ sent: false, error: fieldErrors(parsed.error)["email"] }, { status: 400 });
  const response = await postToAuth(request, "/request-password-reset", parsed.data);
  if (response.status === 429) return data({ sent: false, error: TOO_MANY_TRIES }, { status: 429 });
  if (!response.ok) return data({ sent: false, error: "the email could not be sent. try again in a moment." }, { status: 502 });
  return { sent: true, error: undefined };
}

export const meta: Route.MetaFunction = () => unlisted("forgot your password");

export default function ForgotPassword({ actionData }: Route.ComponentProps) {
  return (
    <main className="mx-auto max-w-md px-6 py-12">
      <h1>forgot your password</h1>
      {actionData?.sent ? (
        <p role="status" className="mt-4">
          if that email has an account, a link to choose a new password is on its way. it works for an hour.
        </p>
      ) : (
        <Form method="post" className="mt-4" noValidate>
          <Field name="email" label="email" type="email" autoComplete="email" error={actionData?.error} />
          <Button type="submit" className="mt-6">
            email me a link
          </Button>
        </Form>
      )}
    </main>
  );
}
