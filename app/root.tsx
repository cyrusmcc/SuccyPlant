import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration, useLocation, useRouteLoaderData } from "react-router";
import type { Route } from "./+types/root";
import "./app.css";
import { currentKeeper } from "./auth/auth.server";
import { Trail } from "./explore/ui/Trail";
import { requireEnv } from "./env.server";
import { securityHeaders } from "./site/headers.server";
import { SiteFooter } from "./ui/SiteFooter";
import { SiteHeader } from "./ui/SiteHeader";

export const middleware: Route.MiddlewareFunction[] = [
  async (_args, next) => {
    const response = await next();
    for (const [name, value] of Object.entries(securityHeaders)) response.headers.set(name, value);
    return response;
  },
];

export const meta: Route.MetaFunction = () => [
  { title: "nichepedia" },
  { name: "description", content: "The wiki for whatever you got way too into: shrimp, fish, plants and reptiles." },
];

export async function loader({ request }: Route.LoaderArgs) {
  const keeper = await currentKeeper(request);
  return { keeper: keeper ? { name: keeper.name } : null, origin: requireEnv("BETTER_AUTH_URL") };
}

export function Layout({ children }: { children: React.ReactNode }) {
  const site = useRouteLoaderData<typeof loader>("root");
  const { pathname } = useLocation();
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" type="image/svg+xml" href="/doodles/cactus.svg" />
        <meta property="og:site_name" content="nichepedia" />
        {site ? <link rel="canonical" href={new URL(pathname, site.origin).href} /> : null}
        <Meta />
        <Links />
      </head>
      <body className="min-h-dvh">
        <SiteHeader keeper={site?.keeper ?? null} />
        <Trail />
        {children}
        <SiteFooter />
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  const heading = notFound ? "nothing lives here" : "something went wrong";
  const detail = notFound
    ? "that page does not exist, or it moved."
    : "the page could not load. try again in a moment.";
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <img src="/doodles/potSuccZigDark.svg" alt="" width={72} height={72} />
      <h1>{heading}</h1>
      <p className="mt-4 text-muted">{detail}</p>
      {import.meta.env.DEV && error instanceof Error ? (
        <pre className="mt-6 overflow-x-auto border border-hairline bg-card p-4 font-mono text-sm">
          {error.stack}
        </pre>
      ) : null}
    </main>
  );
}
