import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/welcome.tsx"),
  route("healthz", "routes/healthz.ts"),
  route("api/auth/*", "routes/account/auth-api.ts"),
  route("sign-up", "routes/account/sign-up.tsx"),
  route("sign-in", "routes/account/sign-in.tsx"),
  route("sign-out", "routes/account/sign-out.ts"),
  route(":realm", "routes/realm/layout.tsx", [
    index("routes/realm/home.tsx"),
    route("care/:group", "routes/realm/care-group.tsx"),
    route("tankmates", "routes/realm/tankmates.tsx"),
    route(":species", "routes/realm/species.tsx"),
    route(":species/:variant", "routes/realm/variant.tsx"),
  ]),
] satisfies RouteConfig;
