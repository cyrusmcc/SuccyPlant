// DESIGN.md §14: choosing a new password from the emailed link.
import { data, Form, redirect } from "react-router";
import { fieldErrors, resetForm } from "~/auth/forms";
import { postToAuth, TOO_MANY_TRIES } from "~/auth/request.server";
import { notFound } from "~/realms/params";
import { Button } from "~/ui/Button";
import { Field } from "~/ui/Field";
import { TextLink } from "~/ui/TextLink";
import { unlisted } from "~/ui/titled";
import type { Route } from "./+types/reset-password";

export function loader({ request }: Route.LoaderArgs) {
  const token = new URL(request.url).searchParams.get("token");
  if (!token) notFound();
  return { token };
}

export async function action({ request }: Route.ActionArgs) {
  const parsed = resetForm.safeParse(Object.fromEntries(await request.formData()));
  if (!parsed.success) return data({ expired: false, error: fieldErrors(parsed.error)["password"] }, { status: 400 });
  const { token, password } = parsed.data;
  const response = await postToAuth(request, "/reset-password", { token, newPassword: password });
  if (response.ok) return redirect("/sign-in");
  if (response.status === 429) return data({ expired: false, error: TOO_MANY_TRIES }, { status: 429 });
  return data({ expired: true, error: undefined }, { status: 400 });
}

export const meta: Route.MetaFunction = () => unlisted("choose a new password");

export default function ResetPassword({ loaderData, actionData }: Route.ComponentProps) {
  return (
    <main className="mx-auto max-w-md px-6 py-12">
      <h1>choose a new password</h1>
      {actionData?.expired ? (
        <p role="alert" className="mt-4 text-bad">
          that link has been used or is too old. <TextLink to="/forgot-password">ask for a new one</TextLink>.
        </p>
      ) : null}
      <Form method="post" className="mt-4" noValidate>
        <input type="hidden" name="token" value={loaderData.token} />
        <Field name="password" label="new password" type="password" autoComplete="new-password" error={actionData?.error} />
        <Button type="submit" className="mt-6">
          save it
        </Button>
      </Form>
    </main>
  );
}
