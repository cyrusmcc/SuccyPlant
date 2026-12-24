import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration, useRouteLoaderData } from "react-router";
import type { Route } from "./+types/root";
import "./app.css";
import { currentKeeper } from "./auth/auth.server";
import { Trail } from "./explore/ui/Trail";
import { SiteHeader } from "./ui/SiteHeader";

export const meta: Route.MetaFunction = () => [
  { title: "nichepedia" },
  { name: "description", content: "The wiki for whatever you got way too into: shrimp, fish, plants and reptiles." },
];

export async function loader({ request }: Route.LoaderArgs) {
  return { keeper: await currentKeeper(request) };
}

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" type="image/svg+xml" href="/doodles/cactus.svg" />
        <Meta />
        <Links />
      </head>
      <body className="min-h-dvh">
        <SiteHeader keeper={useRouteLoaderData<typeof loader>("root")?.keeper ?? null} />
        <Trail />
        {children}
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
