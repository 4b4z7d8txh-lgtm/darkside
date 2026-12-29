/**
 * Deletes 360° rounds whose last day has passed. The app does this by itself once an hour, but
 * only while people use it. Run this once a day, for example with cron.
 */
import { PrismaClient } from "@/generated/prisma/client";
import { databaseUrl, isPostgres } from "@/lib/round/database-url";
import { purge } from "@/lib/round/service";

async function main() {
  try {
    process.loadEnvFile();
  } catch {
    // No .env file. The settings come from the environment itself.
  }
  const url = databaseUrl(process.env.DATABASE_URL);
  if (!url) throw new Error("DATABASE_URL isn't set, so there is nothing to clean up.");
  const adapter = isPostgres(url)
    ? new (await import("@prisma/adapter-pg")).PrismaPg({ connectionString: url })
    : new (await import("@prisma/adapter-better-sqlite3")).PrismaBetterSqlite3({ url });
  const db = new PrismaClient({ adapter });
  try {
    const count = await purge(db, new Date());
    console.log(count === 1 ? "Deleted 1 round." : `Deleted ${count} rounds.`);
  } finally {
    await db.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
