import "server-only";
import { createHash, randomUUID } from "node:crypto";
import type { z } from "zod";
import type { PrismaClient } from "@/generated/prisma/client";
import { getDb } from "./db";
import { Limiter } from "./limiter";
import { PROBLEMS, type ServerProblem } from "./messages";
import { purge } from "./service";

const HOUR = 3_600_000;
export const limits = {
  create: new Limiter({ windowMs: HOUR, perClient: 10, overall: 500 }),
  /** Several observers can share one address, at home or at work. */
  answer: new Limiter({ windowMs: HOUR, perClient: 40, overall: 5000 }),
  read: new Limiter({ windowMs: 60_000, perClient: 60, overall: 5000 }),
};

const MAX_BODY_BYTES = 2000;

export function reply(body: object, status = 200): Response {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export function problem(name: ServerProblem): Response {
  return reply({ problem: name }, PROBLEMS[name]);
}

/** Forgotten when the server restarts, so nobody can turn a scrambled address back later. */
const salt = randomUUID();

/** The address is only ever used like this: scrambled, in memory, to count requests. */
function clientOf(request: Request): string {
  const address = request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? "";
  return createHash("sha256").update(salt).update(address).digest("base64");
}

let nextPurge = 0;

/** What every request about a round goes through before it reaches the database. */
export async function handle(
  request: Request,
  limiter: Limiter,
  run: (db: PrismaClient) => Promise<Response>,
): Promise<Response> {
  const from = request.headers.get("sec-fetch-site");
  if (from && from !== "same-origin") return problem("not-allowed");
  const now = Date.now();
  if (!limiter.allow(clientOf(request), now)) return problem("slow-down");
  const connection = getDb();
  if (!connection) return problem("off");
  try {
    const db = await connection;
    if (now >= nextPurge) {
      nextPurge = now + HOUR;
      await purge(db, new Date(now));
    }
    return await run(db);
  } catch (error) {
    // Only the kind of error. Its text could hold parts of a request.
    console.error("A request about a 360° round failed:", error instanceof Error ? error.name : "");
    return problem("failed");
  }
}

/** The secret in the Authorization header, or null when there is none. */
export function bearer(request: Request): string | null {
  return /^Bearer (\S{1,100})$/.exec(request.headers.get("authorization") ?? "")?.[1] ?? null;
}

async function readText(request: Request): Promise<string | null> {
  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of request.body ?? []) {
    size += chunk.byteLength;
    if (size > MAX_BODY_BYTES) return null;
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString("utf8");
}

/** The body, or null when it's too long, not JSON or not what was asked for. */
export async function readBody<T>(request: Request, schema: z.ZodType<T>): Promise<T | null> {
  if (!request.headers.get("content-type")?.startsWith("application/json")) return null;
  try {
    const parsed = schema.safeParse(JSON.parse((await readText(request)) ?? ""));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
