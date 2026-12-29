import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@/generated/prisma/client";

/**
 * A fresh SQLite file with the real migrations. Set TEST_DATABASE_URL to run the same tests on
 * PostgreSQL. That database has to be migrated already, and its rounds are deleted.
 */
export async function testDatabase(): Promise<{
  url: string;
  db: PrismaClient;
  close: () => Promise<void>;
}> {
  const postgres = process.env.TEST_DATABASE_URL;
  if (postgres) {
    const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: postgres }) });
    await db.round.deleteMany();
    return { url: postgres, db, close: () => db.$disconnect() };
  }

  const folder = mkdtempSync(path.join(tmpdir(), "mirror-"));
  const url = `file:${path.join(folder, "test.db")}`;
  const db = new PrismaClient({ adapter: new PrismaBetterSqlite3({ url }) });
  for (const entry of readdirSync("prisma/migrations", { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const sql = readFileSync(`prisma/migrations/${entry.name}/migration.sql`, "utf8");
    for (const statement of sql.split(/;\s*\n/).filter((part) => part.trim())) {
      await db.$executeRawUnsafe(statement);
    }
  }
  return {
    url,
    db,
    close: async () => {
      await db.$disconnect();
      rmSync(folder, { recursive: true });
    },
  };
}
