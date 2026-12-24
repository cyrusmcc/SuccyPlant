import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/welcome.tsx"),
  route("healthz", "routes/healthz.ts"),
  route("api/auth/*", "routes/account/auth-api.ts"),
  route("sign-up", "routes/account/sign-up.tsx"),
  route("sign-in", "routes/account/sign-in.tsx"),
  route("sign-out", "routes/account/sign-out.ts"),
  route("search", "routes/search.tsx"),
  route("random", "routes/random.ts"),
  route("what-links-here", "routes/what-links-here.tsx"),
  route("favourite", "routes/favourite.tsx"),
  route("my/lists", "routes/my-lists.tsx"),
  route("lists/:id", "routes/list.tsx"),
  route(":realm", "routes/realm/layout.tsx", [
    index("routes/realm/home.tsx"),
    route("care/:group", "routes/realm/care-group.tsx"),
    route("tankmates", "routes/realm/tankmates.tsx"),
    route("a-to-z", "routes/realm/a-to-z.tsx"),
    route("newest", "routes/realm/newest.tsx"),
    route("random", "routes/realm/random.ts"),
    route("genes", "routes/realm/genes.tsx"),
    route(":species", "routes/realm/taxon.tsx"),
    route(":species/:variant", "routes/realm/variant.tsx"),
    route(":species/genes/:gene", "routes/realm/gene.tsx"),
  ]),
] satisfies RouteConfig;
