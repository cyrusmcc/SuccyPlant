import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: ["./app/catalogue/schema.ts", "./app/genes/schema.ts", "./app/lists/schema.ts", "./app/auth/schema.ts"],
  out: "./drizzle",
  dbCredentials: { url: process.env["DATABASE_URL"] ?? "" },
});
