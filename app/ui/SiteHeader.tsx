import { Form, Link, NavLink, useLocation } from "react-router";
import { realms } from "~/realms/realms";

const inkLink = "text-ink underline underline-offset-2";

export function SiteHeader({ keeper }: { keeper: { name: string } | null }) {
  const here = useLocation().pathname.split("/")[1];
  const realm = realms.find((r) => r.slug === here);
  return (
    <header className="border-b border-ink bg-lime">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-7 gap-y-3 px-6 py-3">
        <Link to="/" className="font-display text-3xl leading-none font-bold">
          nichepedia
        </Link>
        <nav aria-label="realms" className="flex flex-wrap gap-x-5 gap-y-1">
          {realms.map((r) => (
            <NavLink key={r.slug} to={`/${r.slug}`} className={`${inkLink} aria-[current=page]:font-semibold`}>
              {r.name}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-4 text-sm lg:order-last">
          {keeper ? (
            <>
              <span>
                hi{" "}
                <Link to="/account" className={inkLink}>
                  {keeper.name}
                </Link>
              </span>
              <Link to="/my/lists" className={inkLink}>
                your lists
              </Link>
              <Form method="post" action="/sign-out">
                <button type="submit" className={inkLink}>
                  sign out
                </button>
              </Form>
            </>
          ) : (
            <Link to="/sign-in" className={inkLink}>
              sign in
            </Link>
          )}
        </div>
        <div className="flex w-full gap-2 sm:w-auto lg:ml-auto">
          <Form action="/search" role="search" className="min-w-0 grow">
            <input
              type="search"
              name="q"
              aria-label="search"
              placeholder="crystal red, hoya, crestie"
              className="h-11 w-full border border-ink bg-card px-3 sm:w-56"
            />
          </Form>
          <Link to={realm ? `/${realm.slug}/random` : "/random"} className="flex h-11 shrink-0 items-center border border-ink bg-ink px-4 text-card">
            random page
          </Link>
        </div>
      </div>
    </header>
  );
}
