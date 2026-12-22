import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";

const sources = ["app/**/*.test.ts", "seed/**/*.test.ts", "opendata/**/*.test.ts"];
const dbTests = sources.map((s) => s.replace("*.test.ts", "*.db.test.ts"));

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    env: loadEnv("test", process.cwd(), ""),
    projects: [
      { extends: true, test: { name: "unit", include: sources, exclude: dbTests } },
      // Database tests share one database, so their files run one at a time.
      { extends: true, test: { name: "db", include: dbTests, fileParallelism: false } },
    ],
  },
});
