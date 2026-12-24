import { data, Form, redirect } from "react-router";
import { currentKeeper, getAuth } from "~/auth/auth.server";
import { fieldErrors, signInForm, textField } from "~/auth/forms";
import { redirectWithCookies } from "~/auth/session.server";
import { Button } from "~/ui/Button";
import { Field } from "~/ui/Field";
import { TextLink } from "~/ui/TextLink";
import type { Route } from "./+types/sign-in";

export async function loader({ request }: Route.LoaderArgs) {
  if (await currentKeeper(request)) return redirect("/");
  return null;
}

export async function action({ request }: Route.ActionArgs) {
  const form = await request.formData();
  const parsed = signInForm.safeParse(Object.fromEntries(form));
  const values = { email: textField(form, "email") };
  if (!parsed.success) return data({ errors: fieldErrors(parsed.error), values }, { status: 400 });

  const response = await getAuth().api.signInEmail({ body: parsed.data, headers: request.headers, asResponse: true });
  if (response.ok) return redirectWithCookies("/", response);
  return data({ errors: { form: "that email and password don't match an account." }, values }, { status: 400 });
}

export const meta: Route.MetaFunction = () => [{ title: "sign in · succy" }];

export default function SignIn({ actionData }: Route.ComponentProps) {
  const errors: Partial<Record<string, string>> = actionData?.errors ?? {};
  return (
    <main className="mx-auto max-w-md px-6 py-12">
      <h1 className="font-hand text-6xl leading-none">sign in</h1>
      <Form method="post" className="mt-4" noValidate>
        <Field name="email" label="email" type="email" autoComplete="email" error={errors["email"]} defaultValue={actionData?.values.email ?? ""} />
        <Field name="password" label="password" type="password" autoComplete="current-password" error={errors["password"]} />
        {errors["form"] ? (
          <p role="alert" className="mt-4 text-sm text-bad">
            {errors["form"]}
          </p>
        ) : null}
        <Button type="submit" className="mt-6">
          sign in
        </Button>
      </Form>
      <p className="mt-6 text-sm">
        new here? <TextLink to="/sign-up">make an account</TextLink>
      </p>
    </main>
  );
}
