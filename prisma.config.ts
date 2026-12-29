import { defineConfig } from "prisma/config";
import { databaseUrl, isPostgres } from "./src/lib/round/database-url";

try {
  process.loadEnvFile();
} catch {
  // No .env file. The settings come from the environment itself.
}

const url = databaseUrl(process.env.DATABASE_URL);
const folder = url && isPostgres(url) ? "prisma/postgres" : "prisma";

export default defineConfig({
  schema: `${folder}/schema.prisma`,
  migrations: { path: `${folder}/migrations` },
  ...(url ? { datasource: { url } } : {}),
});
