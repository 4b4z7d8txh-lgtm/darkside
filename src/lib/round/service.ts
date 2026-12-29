import { randomUUID } from "node:crypto";
import type { PrismaClient } from "@/generated/prisma/client";
import { hashKey, newCode, newKey } from "./keys";
import {
  averageTotals,
  expiryFor,
  lastDay,
  MAX_ANSWERS,
  MIN_ANSWERS,
  type Averages,
  type FormScale,
  type Totals,
} from "./rules";

export interface RoundStatus {
  open: boolean;
  answered: number;
  lastDay: string;
  averages: Averages | null;
}

/** Remove rounds that are over, with everything in them. */
export async function purge(db: PrismaClient, now: Date): Promise<number> {
  const { count } = await db.round.deleteMany({ where: { expiresAt: { lte: now } } });
  return count;
}

export async function createRound(
  db: PrismaClient,
  form: string,
  now: Date,
): Promise<{ ownerKey: string; linkKey: string; lastDay: string }> {
  const ownerKey = newKey();
  const linkKey = newKey();
  const expiresAt = expiryFor(now);
  await db.round.create({
    data: {
      id: randomUUID(),
      ownerHash: hashKey(ownerKey),
      linkHash: hashKey(linkKey),
      form,
      expiresAt,
    },
  });
  return { ownerKey, linkKey, lastDay: lastDay(expiresAt) };
}

/** What the owner may know: how many have answered, and averages once the round is closed. */
export async function readRound(
  db: PrismaClient,
  ownerKey: string,
  now: Date,
): Promise<RoundStatus | null> {
  const round = await db.round.findFirst({
    where: { ownerHash: hashKey(ownerKey), expiresAt: { gt: now } },
  });
  if (!round) return null;
  return {
    open: round.open,
    answered: round.answered,
    lastDay: lastDay(round.expiresAt),
    averages: round.averages as Averages | null,
  };
}

/**
 * Close a round, keep the averages and delete the answers behind them. All of it happens or
 * none of it. Asking again returns the same averages, in case the first reply got lost.
 */
export async function closeRound(
  db: PrismaClient,
  ownerKey: string,
  scales: FormScale[],
  now: Date,
): Promise<{ answered: number; averages: Averages } | "too-few" | null> {
  const mine = { ownerHash: hashKey(ownerKey), expiresAt: { gt: now } };
  return db.$transaction(async (tx) => {
    // Closing first locks the round, so nobody can answer while the averages are worked out.
    const { count } = await tx.round.updateMany({
      where: { ...mine, open: true, answered: { gte: MIN_ANSWERS } },
      data: { open: false },
    });
    const round = await tx.round.findFirst({ where: mine });
    if (!round) return null;
    if (round.open) return "too-few";
    if (count === 0) {
      return { answered: round.answered, averages: round.averages as Averages };
    }

    const answers = await tx.answer.findMany({ where: { roundId: round.id } });
    const averages = averageTotals(
      scales,
      answers.map((answer) => answer.totals as Totals),
    );
    await tx.round.update({ where: { id: round.id }, data: { averages } });
    await tx.answer.deleteMany({ where: { roundId: round.id } });
    return { answered: round.answered, averages };
  });
}

/** Deleting something that's already gone is fine. */
export async function deleteRound(db: PrismaClient, ownerKey: string): Promise<void> {
  await db.round.deleteMany({ where: { ownerHash: hashKey(ownerKey) } });
}

export type Invitation = "open" | "full" | "ended";

export async function readInvitation(
  db: PrismaClient,
  linkKey: string,
  form: string,
  now: Date,
): Promise<Invitation> {
  const round = await db.round.findFirst({
    where: { linkHash: hashKey(linkKey), form, open: true, expiresAt: { gt: now } },
    select: { answered: true },
  });
  if (!round) return "ended";
  return round.answered < MAX_ANSWERS ? "open" : "full";
}

/** Save one observer's totals. Returns the code that takes them back. */
export async function addAnswer(
  db: PrismaClient,
  linkKey: string,
  form: string,
  totals: Totals,
  now: Date,
): Promise<{ code: string } | Exclude<Invitation, "open">> {
  const linkHash = hashKey(linkKey);
  const code = newCode();
  const saved = await db.$transaction(async (tx) => {
    // Counting and checking in one step keeps a sixth answer out, even at the same moment.
    const { count } = await tx.round.updateMany({
      where: { linkHash, form, open: true, answered: { lt: MAX_ANSWERS }, expiresAt: { gt: now } },
      data: { answered: { increment: 1 } },
    });
    if (count === 0) return false;
    const round = await tx.round.findUniqueOrThrow({ where: { linkHash }, select: { id: true } });
    await tx.answer.create({
      data: { id: randomUUID(), roundId: round.id, withdrawHash: hashKey(code), totals },
    });
    return true;
  });
  if (saved) return { code };
  const invitation = await readInvitation(db, linkKey, form, now);
  return invitation === "open" ? "ended" : invitation;
}

/** Take an answer back. Only works while the round is open: after that, it's gone anyway. */
export async function withdrawAnswer(db: PrismaClient, code: string): Promise<boolean> {
  const withdrawHash = hashKey(code);
  const answer = await db.answer.findUnique({ where: { withdrawHash } });
  if (!answer) return false;
  try {
    return await db.$transaction(async (tx) => {
      // The round comes first here too. Two changes at once then wait instead of colliding.
      const { count } = await tx.round.updateMany({
        where: { id: answer.roundId, open: true },
        data: { answered: { decrement: 1 } },
      });
      if (count === 0) return false;
      const removed = await tx.answer.deleteMany({ where: { id: answer.id } });
      if (removed.count === 0) throw new AlreadyGone();
      return true;
    });
  } catch (error) {
    if (error instanceof AlreadyGone) return false;
    throw error;
  }
}

class AlreadyGone extends Error {}
