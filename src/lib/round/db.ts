import "server-only";
import { PrismaClient } from "@/generated/prisma/client";
import { getEnv } from "@/lib/env";
import { databaseUrl, isPostgres } from "./database-url";

async function connect(url: string): Promise<PrismaClient> {
  if (isPostgres(url)) {
    const { PrismaPg } = await import("@prisma/adapter-pg");
    return new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
  }
  const { PrismaBetterSqlite3 } = await import("@prisma/adapter-better-sqlite3");
  return new PrismaClient({ adapter: new PrismaBetterSqlite3({ url }) });
}

/** Kept outside the module, because the development server loads modules again and again. */
const shared = globalThis as { mirrorDatabase?: Promise<PrismaClient> };

/** The database, or null when this copy of the app runs without one. */
export function getDb(): Promise<PrismaClient> | null {
  const url = databaseUrl(getEnv().DATABASE_URL);
  if (!url) return null;
  shared.mirrorDatabase ??= connect(url);
  return shared.mirrorDatabase;
}
