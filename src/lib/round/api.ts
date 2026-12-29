import type { z } from "zod";
import {
  closedSchema,
  createdSchema,
  doneSchema,
  invitationSchema,
  problemSchema,
  sentSchema,
  statusSchema,
  type ServerProblem,
} from "./messages";
import type { Totals } from "./rules";

/** Requests from the browser. Keys travel in a header, so they never end up in an address. */

export type Problem = ServerProblem | "offline";
export type Reply<T> = { ok: true; data: T } | { ok: false; problem: Problem };

async function ask<T>(
  path: string,
  method: "GET" | "POST" | "DELETE",
  schema: z.ZodType<T>,
  key?: string,
  body?: object,
): Promise<Reply<T>> {
  let response: Response;
  try {
    response = await fetch(`/api/round${path}`, {
      method,
      headers: {
        ...(key ? { Authorization: `Bearer ${key}` } : {}),
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
      credentials: "omit",
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    return { ok: false, problem: "offline" };
  }
  try {
    const reply: unknown = await response.json();
    if (response.ok) return { ok: true, data: schema.parse(reply) };
    return { ok: false, problem: problemSchema.parse(reply).problem };
  } catch {
    return { ok: false, problem: "failed" };
  }
}

export const startRound = () => ask("", "POST", createdSchema);
export const askRound = (ownerKey: string) => ask("", "GET", statusSchema, ownerKey);
export const endRound = (ownerKey: string) => ask("/close", "POST", closedSchema, ownerKey);
export const eraseRound = (ownerKey: string) => ask("", "DELETE", doneSchema, ownerKey);

export const askInvitation = (linkKey: string) =>
  ask("/invitation", "GET", invitationSchema, linkKey);
export const sendTotals = (linkKey: string, totals: Totals) =>
  ask("/answers", "POST", sentSchema, linkKey, { totals });
export const takeBack = (code: string) =>
  ask("/answers", "DELETE", doneSchema, code.replace(/\s/g, ""));
