import { Form, NavLink } from "react-router";
import { realms } from "~/realms/realms";
import { TextLink } from "./TextLink";

export function SiteHeader({ keeper }: { keeper: { name: string } | null }) {
  return (
    <header className="border-b border-hairline bg-card">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-2 px-6 py-3">
        <NavLink to="/" className="font-hand text-4xl leading-none no-underline">
          succy
        </NavLink>
        <nav aria-label="realms" className="flex flex-wrap gap-5 text-sm">
          {realms.map((realm) => (
            <NavLink
              key={realm.slug}
              to={`/${realm.slug}`}
              data-realm={realm.slug}
              className="underline decoration-accent decoration-2 underline-offset-4 aria-[current=page]:font-semibold"
            >
              {realm.name}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-4 text-sm">
          {keeper ? (
            <>
              <span>hi {keeper.name}</span>
              <TextLink to="/my/lists">your lists</TextLink>
              <Form method="post" action="/sign-out">
                <button type="submit" className="underline decoration-hairline decoration-2 underline-offset-4">
                  sign out
                </button>
              </Form>
            </>
          ) : (
            <TextLink to="/sign-in">sign in</TextLink>
          )}
        </div>
      </div>
    </header>
  );
}
