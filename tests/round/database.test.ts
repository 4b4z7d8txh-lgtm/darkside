import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { databaseUrl, isPostgres } from "@/lib/round/database-url";

const lines = (file: string) =>
  readFileSync(file, "utf8")
    .split("\n")
    .filter((line) => !line.startsWith("//"));
const migrations = (folder: string) =>
  readdirSync(folder).filter((name) => name !== "migration_lock.toml");

describe("the two databases", () => {
  it("have the same tables", () => {
    const expected = lines("prisma/schema.prisma").map((line) =>
      line
        .replace('"sqlite"', '"postgresql"')
        .replace('"../src/generated/prisma"', '"../../src/generated/prisma"'),
    );
    expect(lines("prisma/postgres/schema.prisma")).toEqual(expected);
  });

  it("have the same migrations", () => {
    expect(migrations("prisma/postgres/migrations")).toEqual(migrations("prisma/migrations"));
  });
});

describe("the address of the database", () => {
  it("counts file paths from the project folder", () => {
    expect(databaseUrl("file:./data.db")).toBe(`file:${path.join(process.cwd(), "data.db")}`);
    expect(databaseUrl("file:/srv/data.db")).toBe("file:/srv/data.db");
  });

  it("recognises PostgreSQL", () => {
    for (const url of ["postgresql://u:p@host/db", "postgres://u:p@host/db"]) {
      expect(databaseUrl(url)).toBe(url);
      expect(isPostgres(url)).toBe(true);
    }
    expect(isPostgres("file:./postgres.db")).toBe(false);
  });

  it("may be missing, but not nonsense", () => {
    expect(databaseUrl(undefined)).toBeNull();
    expect(databaseUrl("")).toBeNull();
    expect(() => databaseUrl("mysql://host/db")).toThrow(/DATABASE_URL/);
  });
});
