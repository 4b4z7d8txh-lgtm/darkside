import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
      "@data": path.resolve(import.meta.dirname, "data"),
      // Next.js supplies this marker at build time. In tests it is a no-op.
      "server-only": path.resolve(import.meta.dirname, "tests/support/empty.ts"),
    },
  },
  test: {
    // On PostgreSQL the files share one database, so they have to take turns.
    fileParallelism: !process.env.TEST_DATABASE_URL,
    environment: "node",
    include: ["tests/**/*.test.{ts,tsx}"],
  },
});
