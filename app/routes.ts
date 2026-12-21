import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/welcome.tsx"),
  route("healthz", "routes/healthz.ts"),
  route(":realm", "routes/realm/layout.tsx", [
    index("routes/realm/home.tsx"),
    route("care/:group", "routes/realm/care-group.tsx"),
    route("tankmates", "routes/realm/tankmates.tsx"),
    route(":species", "routes/realm/species.tsx"),
    route(":species/:variant", "routes/realm/variant.tsx"),
  ]),
] satisfies RouteConfig;
