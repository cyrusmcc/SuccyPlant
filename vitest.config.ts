import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    include: ["app/**/*.test.ts", "seed/**/*.test.ts", "tests/**/*.test.ts"],
    environment: "node",
  },
});
