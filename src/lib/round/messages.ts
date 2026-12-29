import { z } from "zod";

/** What browser and server say to each other about a 360° round. Both sides check it. */

export const PROBLEMS = {
  /** This copy of the app has no database. */
  off: 503,
  "slow-down": 429,
  "not-allowed": 403,
  invalid: 400,
  "too-few": 409,
  full: 409,
  ended: 410,
  failed: 500,
} as const;
export type ServerProblem = keyof typeof PROBLEMS;

export const problemSchema = z.object({
  problem: z.enum(Object.keys(PROBLEMS) as [ServerProblem, ...ServerProblem[]]),
});

const day = z.iso.date();
const averages = z.record(z.string(), z.number().nullable());

export const createdSchema = z.object({
  ownerKey: z.string(),
  linkKey: z.string(),
  lastDay: day,
});

export const statusSchema = z.object({
  open: z.boolean(),
  answered: z.number().int().nonnegative(),
  lastDay: day,
  averages: averages.nullable(),
});

export const closedSchema = z.object({
  answered: z.number().int().nonnegative(),
  averages,
});

export const invitationSchema = z.object({ state: z.enum(["open", "full", "ended"]) });

export const answerSchema = z.strictObject({
  totals: z.record(z.string(), z.number().int().nullable()),
});

export const sentSchema = z.object({ code: z.string() });

export const doneSchema = z.object({ done: z.literal(true) });
