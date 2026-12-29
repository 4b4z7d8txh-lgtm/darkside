import { describe, expect, it } from "vitest";
import { summarise } from "@/lib/instruments/registry";
import { compareRound, gapFor, ownResult } from "@/lib/round/compare";
import {
  addRound,
  closedRounds,
  dropEnded,
  dropRound,
  forgetServer,
  openRound,
  saveAverages,
  setAnswered,
} from "@/lib/round/state";
import { countSaved, emptyState, storeSchema, type Result, type Round } from "@/lib/store/schema";
import { loadFile, readFile, toFile } from "@/lib/store/transfer";
import { loadInstrument } from "../support/instruments";

const round = (id: number, change: Partial<Round> = {}): Round => ({
  id: `00000000-0000-4000-8000-${String(id).padStart(12, "0")}`,
  instrumentId: "ipip-impact",
  createdAt: "2026-12-01T10:00:00.000Z",
  lastDay: "2026-12-31",
  linkKey: "link",
  ownerKey: "owner",
  answered: 0,
  closed: null,
  ...change,
});

const result = (id: number, completedAt: string, raw: (number | null)[]): Result => ({
  id: `00000000-0000-4000-8000-${String(id).padStart(12, "0")}`,
  instrumentId: "ipip-impact",
  instrumentVersion: "1.0.0",
  completedAt,
  scores: ["morality", "altruism", "cooperation", "modesty", "sympathy"].map((subscaleId, i) => ({
    subscaleId,
    raw: raw[i] ?? null,
    answered: 4,
    total: 4,
  })),
  quality: {
    flags: [],
    secondsPerItem: 5,
    attentionMissed: 0,
    attentionTotal: 1,
    skipped: 0,
  },
  supportTopics: [],
});

describe("rounds in the browser", () => {
  it("follow a round from the link to the averages", () => {
    const first = round(1);
    let state = addRound(first)(emptyState());
    state = setAnswered(first.id, 3)(state);
    expect(openRound(state)).toEqual({ ...first, answered: 3 });
    expect(closedRounds(state)).toEqual([]);

    const now = new Date("2026-12-29T12:00:00.000Z");
    state = saveAverages(first.id, { answered: 4, averages: { morality: 3.8 } }, now)(state);
    state = forgetServer(first.id)(state);
    expect(openRound(state)).toBeNull();
    expect(closedRounds(state)).toEqual([
      {
        ...first,
        answered: 4,
        ownerKey: null,
        closed: { at: "2026-12-29T12:00:00.000Z", averages: { morality: 3.8 } },
      },
    ]);
    expect(storeSchema.safeParse(state).success).toBe(true);
    expect(dropRound(first.id)(state).rounds).toEqual([]);
  });

  it("keep averages when an old reply arrives late", () => {
    const now = new Date("2026-12-29T12:00:00.000Z");
    const averages = { morality: 3.8 };
    const closed = saveAverages(round(1).id, { answered: 4, averages }, now)(
      addRound(round(1))(emptyState()),
    );
    expect(setAnswered(round(1).id, 3)(closed)).toEqual(closed);
    expect(dropEnded(round(1).id)(closed)).toEqual(closed);
    expect(dropEnded(round(1).id)(addRound(round(1))(emptyState())).rounds).toEqual([]);
  });

  it("stay open when a file is loaded, because their key exists nowhere else", () => {
    const now = new Date("2026-12-29T12:00:00.000Z");
    const result = { at: now.toISOString(), averages: {} };
    const saved = { ...emptyState(), rounds: [round(1, { closed: result, ownerKey: null })] };
    const read = readFile(toFile(saved, "live", now).text, "live");
    if (!read.ok) throw new Error(read.problem);
    const here = { ...emptyState(), rounds: [round(2, { closed: result }), round(3)] };
    expect(loadFile(read.file)(here).rounds).toEqual([...saved.rounds, round(3)]);
    // Loading the same file again changes nothing.
    const again = loadFile(read.file)(here);
    expect(loadFile(read.file)(again).rounds).toEqual(again.rounds);
  });

  it("list the newest round first and count as saved data", () => {
    const at = (day: string) => ({ closed: { at: `${day}T10:00:00.000Z`, averages: {} } });
    const state = {
      ...emptyState(),
      rounds: [round(1, at("2026-10-01")), round(2, at("2026-12-01")), round(3)],
    };
    expect(closedRounds(state).map(({ id }) => id.at(-1))).toEqual(["2", "1"]);
    expect(countSaved(state)).toEqual([["rounds", 3]]);
  });

  it("are missing from older documents, which still open", () => {
    const { rounds: _rounds, ...older } = emptyState();
    expect(storeSchema.parse(older).rounds).toEqual([]);
  });
});

describe("the comparison", () => {
  const instrument = summarise(loadInstrument("ipip-impact"));

  it("measures a gap against the likely range of the own score", () => {
    // Morality: SD 2.88 / 4 = 0.72, reliability .74, so the error is 0.72 × √0.26 = 0.367 and
    // the range ±0.72. A score of 4.0 reaches from 3.28 to 4.72.
    const averages = { morality: 3.2, altruism: 3.3, cooperation: 5, modesty: null, sympathy: 2 };
    const own = result(1, "2026-12-01T10:00:00.000Z", [4, 4, 3.5, 3, null]);
    const rows = compareRound(instrument, averages, own);
    expect(rows[0]?.own?.reading?.low).toBeCloseTo(3.28, 2);
    expect(rows[0]?.own?.reading?.high).toBeCloseTo(4.72, 2);
    expect(rows.map(({ construct, others, gap }) => [construct, others, gap])).toEqual([
      ["morality", 3.2, "lower"],
      ["altruism", 3.3, "lower"],
      ["cooperation", 5, "higher"],
      ["modesty", null, null],
      ["sympathy", 2, null],
    ]);
    expect(rows[4]?.own).toBeNull();
    expect(rows[0]).toMatchObject({ min: 1, max: 5 });
  });

  it("calls everything inside the range close, edges included", () => {
    const own = compareRound(
      instrument,
      {},
      result(1, "2026-12-01T10:00:00.000Z", [4, 4, 4, 4, 4]),
    )[0]?.own;
    if (!own?.reading) throw new Error("Expected a score with a range.");
    expect(gapFor(own, own.reading.low)).toBe("close");
    expect(gapFor(own, own.reading.high)).toBe("close");
    expect(gapFor(own, own.reading.high + 0.01)).toBe("higher");
    expect(gapFor(own, null)).toBeNull();
    expect(gapFor(null, 3)).toBeNull();
  });

  it("uses the own answers from before the round closed", () => {
    const results = [
      result(3, "2026-12-29T18:00:00.000Z", []),
      result(1, "2026-11-01T10:00:00.000Z", []),
      result(2, "2026-12-20T10:00:00.000Z", []),
    ];
    const pick = (closedAt: string) =>
      ownResult(results, "ipip-impact", closedAt)?.id.at(-1) ?? null;
    expect(pick("2026-12-29T12:00:00.000Z")).toBe("2");
    expect(pick("2026-12-30T12:00:00.000Z")).toBe("3");
    expect(pick("2026-10-01T12:00:00.000Z")).toBe("1");
    expect(ownResult(results, "mini-ipip", "2026-12-30T12:00:00.000Z")).toBeNull();
  });
});
