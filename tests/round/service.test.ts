import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { PrismaClient } from "@/generated/prisma/client";
import {
  addAnswer,
  closeRound,
  createRound,
  deleteRound,
  purge,
  readInvitation,
  readRound,
  withdrawAnswer,
} from "@/lib/round/service";
import { testDatabase } from "../support/database";

const FORM = "test@1.0.0";
const scales = [
  { id: "kind", itemCount: 4 },
  { id: "fair", itemCount: 4 },
];
const now = new Date("2026-12-29T14:05:06.789Z");
const later = (iso: string) => new Date(iso);

let db: PrismaClient;
let close: () => Promise<void>;

beforeAll(async () => {
  ({ db, close } = await testDatabase());
});
afterAll(() => close());
beforeEach(() => db.round.deleteMany());

async function roundWith(...totals: [number | null, number | null][]) {
  const round = await createRound(db, FORM, now);
  const codes: string[] = [];
  for (const [kind, fair] of totals) {
    const saved = await addAnswer(db, round.linkKey, FORM, { kind, fair }, now);
    if (typeof saved === "string") throw new Error(saved);
    codes.push(saved.code);
  }
  return { ...round, codes };
}

describe("a round", () => {
  it("goes from the link to averages, and leaves no answers behind", async () => {
    const { ownerKey, linkKey } = await roundWith([20, 17], [16, 16], [12, 12]);
    expect(await readRound(db, ownerKey, now)).toEqual({
      open: true,
      answered: 3,
      lastDay: "2027-01-28",
      averages: null,
    });
    expect(await closeRound(db, ownerKey, scales, now)).toEqual({
      answered: 3,
      averages: { kind: 4, fair: 3.8 },
    });
    expect(await db.answer.count()).toBe(0);
    expect(await readInvitation(db, linkKey, FORM, now)).toBe("ended");
    expect(await addAnswer(db, linkKey, FORM, { kind: 4, fair: 4 }, now)).toBe("ended");
  });

  it("gives the same averages again if the first reply got lost", async () => {
    const { ownerKey } = await roundWith([20, 17], [16, 16], [12, 12]);
    const first = await closeRound(db, ownerKey, scales, now);
    expect(await closeRound(db, ownerKey, scales, now)).toEqual(first);
    expect((await readRound(db, ownerKey, now))?.averages).toEqual({ kind: 4, fair: 3.8 });
  });

  it("doesn't close and shows nothing with fewer than three answers", async () => {
    const { ownerKey } = await roundWith([20, 17], [16, 16]);
    expect(await closeRound(db, ownerKey, scales, now)).toBe("too-few");
    expect(await readRound(db, ownerKey, now)).toMatchObject({
      open: true,
      answered: 2,
      averages: null,
    });
    expect(await db.answer.count()).toBe(2);
  });

  it("takes five answers and not one more, even all at once", async () => {
    const { ownerKey, linkKey } = await roundWith();
    const replies = await Promise.all(
      Array.from({ length: 9 }, () => addAnswer(db, linkKey, FORM, { kind: 8, fair: 8 }, now)),
    );
    expect(replies.filter((reply) => reply === "full")).toHaveLength(4);
    expect(replies.filter((reply) => typeof reply === "object")).toHaveLength(5);
    expect(await db.answer.count()).toBe(5);
    expect(await readInvitation(db, linkKey, FORM, now)).toBe("full");
    expect((await readRound(db, ownerKey, now))?.answered).toBe(5);
  });

  it("averages what was there when it closed, even if answers arrive at that moment", async () => {
    const { ownerKey, linkKey } = await roundWith([20, 20], [20, 20], [20, 20]);
    const [closed, last] = await Promise.all([
      closeRound(db, ownerKey, scales, now),
      addAnswer(db, linkKey, FORM, { kind: 4, fair: 4 }, now),
    ]);
    // Either the fourth answer made it in time and counts, or it was turned away.
    const inTime = typeof last === "object";
    expect(closed).toEqual({
      answered: inTime ? 4 : 3,
      averages: inTime ? { kind: 4, fair: 4 } : { kind: 5, fair: 5 },
    });
    expect(await db.answer.count()).toBe(0);
  });

  it("refuses answers to another version of the statements", async () => {
    const { linkKey } = await roundWith();
    expect(await readInvitation(db, linkKey, "test@2.0.0", now)).toBe("ended");
    expect(await addAnswer(db, linkKey, "test@2.0.0", { kind: 4, fair: 4 }, now)).toBe("ended");
  });

  it("can be deleted at any time, more than once", async () => {
    const { ownerKey, linkKey } = await roundWith([20, 17]);
    await deleteRound(db, ownerKey);
    await deleteRound(db, ownerKey);
    expect(await readRound(db, ownerKey, now)).toBeNull();
    expect(await db.answer.count()).toBe(0);
    expect(await addAnswer(db, linkKey, FORM, { kind: 4, fair: 4 }, now)).toBe("ended");
  });

  it("only opens with the right key", async () => {
    const { linkKey } = await roundWith([20, 17], [16, 16], [12, 12]);
    expect(await readRound(db, linkKey, now)).toBeNull();
    expect(await closeRound(db, linkKey, scales, now)).toBeNull();
    await deleteRound(db, linkKey);
    expect(await db.round.count()).toBe(1);
  });
});

describe("taking an answer back", () => {
  it("removes it and makes room for another", async () => {
    const { ownerKey, codes } = await roundWith([20, 17], [16, 16], [12, 12]);
    expect(await withdrawAnswer(db, codes[1] ?? "")).toBe(true);
    expect(await withdrawAnswer(db, codes[1] ?? "")).toBe(false);
    expect((await readRound(db, ownerKey, now))?.answered).toBe(2);
    expect(await db.answer.count()).toBe(2);
    expect(await closeRound(db, ownerKey, scales, now)).toBe("too-few");
  });

  it("counts once when the button is pressed twice", async () => {
    const { ownerKey, codes } = await roundWith([20, 17], [16, 16], [12, 12]);
    const replies = await Promise.all([1, 2, 3].map(() => withdrawAnswer(db, codes[0] ?? "")));
    expect(replies.filter(Boolean)).toHaveLength(1);
    expect((await readRound(db, ownerKey, now))?.answered).toBe(2);
  });

  it("is over once the round is closed", async () => {
    const { ownerKey, codes } = await roundWith([20, 17], [16, 16], [12, 12]);
    await closeRound(db, ownerKey, scales, now);
    expect(await withdrawAnswer(db, codes[0] ?? "")).toBe(false);
    expect((await readRound(db, ownerKey, now))?.answered).toBe(3);
  });
});

describe("the end date", () => {
  it("lets people answer until the last day is over", async () => {
    const { ownerKey, linkKey } = await roundWith([20, 17], [16, 16], [12, 12]);
    const lastMoment = later("2027-01-28T23:59:59.999Z");
    const over = later("2027-01-29T00:00:00.000Z");
    expect(await readInvitation(db, linkKey, FORM, lastMoment)).toBe("open");
    expect(await readInvitation(db, linkKey, FORM, over)).toBe("ended");
    expect(await readRound(db, ownerKey, over)).toBeNull();
    expect(await closeRound(db, ownerKey, scales, over)).toBeNull();
    expect(await purge(db, lastMoment)).toBe(0);
    expect(await purge(db, over)).toBe(1);
    expect(await db.answer.count()).toBe(0);
  });
});

describe("what the database knows", () => {
  it("has no keys, codes or times in it", async () => {
    const { ownerKey, linkKey, codes } = await roundWith([20, 17], [16, 16]);
    const everything = JSON.stringify([await db.round.findMany(), await db.answer.findMany()]);
    for (const secret of [ownerKey, linkKey, ...codes]) expect(everything).not.toContain(secret);
    expect(everything.match(/\d{4}-\d{2}-\d{2}T[\d:.]+Z/g)).toEqual(["2027-01-29T00:00:00.000Z"]);
  });
});
