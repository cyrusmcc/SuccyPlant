import { data, Form, redirect } from "react-router";
import { currentKeeper } from "~/auth/auth.server";
import { fieldErrors, signUpForm, textField } from "~/auth/forms";
import { postToAuth, TOO_MANY_TRIES } from "~/auth/request.server";
import { authErrorCode, redirectWithCookies } from "~/auth/session.server";
import { Button } from "~/ui/Button";
import { Field } from "~/ui/Field";
import { TextLink } from "~/ui/TextLink";
import { titled } from "~/ui/titled";
import type { Route } from "./+types/sign-up";

export async function loader({ request }: Route.LoaderArgs) {
  if (await currentKeeper(request)) return redirect("/");
  return null;
}

export async function action({ request }: Route.ActionArgs) {
  const form = await request.formData();
  const parsed = signUpForm.safeParse(Object.fromEntries(form));
  const values = { name: textField(form, "name"), email: textField(form, "email") };
  if (!parsed.success) return data({ errors: fieldErrors(parsed.error), values }, { status: 400 });

  const response = await postToAuth(request, "/sign-up/email", parsed.data);
  if (response.ok) return redirectWithCookies("/", response);
  if (response.status === 429) return data({ errors: { form: TOO_MANY_TRIES }, values }, { status: 429 });
  const code = await authErrorCode(response);
  const errors = code?.startsWith("USER_ALREADY_EXISTS")
    ? { email: "that email already has an account. sign in instead." }
    : { form: "the account could not be made. try again in a moment." };
  return data({ errors, values }, { status: 400 });
}

export const meta: Route.MetaFunction = () => titled("make an account");

export default function SignUp({ actionData }: Route.ComponentProps) {
  const errors: Partial<Record<string, string>> = actionData?.errors ?? {};
  return (
    <main className="mx-auto max-w-md px-6 py-12">
      <h1>make an account</h1>
      <p className="mt-2 text-muted">one account for every realm. your favourites and lists stay private unless you share a list.</p>
      <Form method="post" className="mt-4" noValidate>
        <Field name="name" label="keeper name" autoComplete="username" error={errors["name"]} defaultValue={actionData?.values.name ?? ""} />
        <Field name="email" label="email" type="email" autoComplete="email" error={errors["email"]} defaultValue={actionData?.values.email ?? ""} />
        <Field name="password" label="password" type="password" autoComplete="new-password" error={errors["password"]} />
        {errors["form"] ? (
          <p role="alert" className="mt-4 text-sm text-bad">
            {errors["form"]}
          </p>
        ) : null}
        <p className="mt-4 text-sm text-muted">
          what we keep about you is on the <TextLink to="/privacy">privacy page</TextLink>.
        </p>
        <Button type="submit" className="mt-6">
          make my account
        </Button>
      </Form>
      <p className="mt-6 text-sm">
        already have one?{" "}
        <TextLink to="/sign-in">sign in</TextLink>
      </p>
    </main>
  );
}
