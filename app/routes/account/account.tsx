// DESIGN.md §14: a keeper's account: what is held, a copy of it, a new password, or the lot deleted.
import { data, Form, redirect } from "react-router";
import { currentKeeper } from "~/auth/auth.server";
import { accountForm, type FieldErrors, fieldErrors } from "~/auth/forms";
import { postToAuth, TOO_MANY_TRIES } from "~/auth/request.server";
import { redirectWithCookies } from "~/auth/session.server";
import { Box } from "~/ui/Box";
import { Button } from "~/ui/Button";
import { Field } from "~/ui/Field";
import { TextLink } from "~/ui/TextLink";
import { unlisted } from "~/ui/titled";
import type { Route } from "./+types/account";

export async function loader({ request }: Route.LoaderArgs) {
  const keeper = await currentKeeper(request);
  if (!keeper) return redirect("/sign-in");
  return { name: keeper.name, email: keeper.email };
}

const refused = (errors: FieldErrors, status = 400) => data({ errors, saved: false }, { status });

export async function action({ request }: Route.ActionArgs) {
  if (!(await currentKeeper(request))) return redirect("/sign-in");
  const parsed = accountForm.safeParse(Object.fromEntries(await request.formData()));
  if (!parsed.success) return refused(fieldErrors(parsed.error));

  if (parsed.data.intent === "delete") {
    const response = await postToAuth(request, "/delete-user", { password: parsed.data.password });
    if (response.ok) return redirectWithCookies("/", response);
    return refused({ password: response.status === 429 ? TOO_MANY_TRIES : "that isn't your password. nothing was deleted." });
  }

  const { currentPassword, newPassword } = parsed.data;
  const response = await postToAuth(request, "/change-password", { currentPassword, newPassword, revokeOtherSessions: true });
  if (!response.ok) return refused({ currentPassword: response.status === 429 ? TOO_MANY_TRIES : "that isn't the password you use now." });
  const headers = new Headers();
  for (const cookie of response.headers.getSetCookie()) headers.append("set-cookie", cookie);
  return data({ errors: {}, saved: true }, { headers });
}

export const meta: Route.MetaFunction = () => unlisted("your account");

export default function Account({ loaderData, actionData }: Route.ComponentProps) {
  const errors: FieldErrors = actionData?.errors ?? {};
  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <h1>your account</h1>
      <p className="mt-2 text-muted">
        {loaderData.name}, {loaderData.email}
      </p>

      <Box title="your data" className="mt-8">
        <p>
          <a href="/account/export" className="text-link underline underline-offset-2">
            download your name, email, favourites, notes and lists
          </a>{" "}
          as a file. the <TextLink to="/privacy">privacy page</TextLink> says what else is kept.
        </p>
      </Box>

      <Box title="change your password" className="mt-5">
        {actionData?.saved ? <p role="status">saved. anywhere else you were signed in has been signed out.</p> : null}
        <Form method="post" noValidate>
          <Field name="currentPassword" label="password now" type="password" autoComplete="current-password" error={errors["currentPassword"]} />
          <Field name="newPassword" label="new password" type="password" autoComplete="new-password" error={errors["newPassword"]} />
          <Button type="submit" name="intent" value="password" className="mt-6">
            change it
          </Button>
        </Form>
      </Box>

      <Box title="delete your account" className="mt-5">
        <p>this deletes your account, favourites, notes and lists right away. it can&apos;t be undone.</p>
        <Form method="post" noValidate>
          <Field name="password" label="your password" type="password" autoComplete="off" error={errors["password"]} />
          <Button type="submit" name="intent" value="delete" className="mt-6">
            delete everything
          </Button>
        </Form>
      </Box>
    </main>
  );
}
