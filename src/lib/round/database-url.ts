import path from "node:path";

export const isPostgres = (url: string): boolean => /^postgres(ql)?:\/\//.test(url);

/**
 * The address of the database, or null when none is set. File paths are counted from the
 * project folder, so the app and the Prisma commands always mean the same file.
 */
export function databaseUrl(value: string | undefined): string | null {
  if (!value) return null;
  if (isPostgres(value)) return value;
  if (value.startsWith("file:")) return `file:${path.resolve(value.slice("file:".length))}`;
  throw new Error("DATABASE_URL must start with file: or postgresql://");
}
