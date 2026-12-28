import { describe, expect, it } from "vitest";
import { EXERCISES, exercisePath, findExercise, MODULES } from "@/lib/growth/modules";
import {
  checkInStatus,
  moduleProgress,
  openExperiments,
  suggestFromScores,
} from "@/lib/growth/progress";
import { latestScores } from "@/lib/impact/patterns";
import { getSummaries } from "@/lib/instruments/registry";
import type { CheckIn, Experiment, Result } from "@/lib/store/schema";

const live = getSummaries("live");
const done = (exercise: string, at: string) => ({ id: at, exercise, at });

/** SD4 scores in the order Machiavellianism, narcissism, psychopathy, sadism. */
function sd4(raws: number[]): Result {
  const instrument = live.find((entry) => entry.id === "sd4")!;
  return {
    id: "sd4",
    instrumentId: "sd4",
    instrumentVersion: instrument.version,
    completedAt: "2026-06-01T09:00:00.000Z",
    scores: instrument.subscales.map(({ id, itemCount }, i) => ({
      subscaleId: id,
      raw: raws[i] ?? null,
      answered: itemCount,
      total: itemCount,
    })),
    quality: { flags: [], secondsPerItem: 5, attentionMissed: 0, attentionTotal: 0, skipped: 0 },
    supportTopics: [],
  };
}

describe("the program", () => {
  it("has six modules of three exercises, each with its own id", () => {
    expect(MODULES).toHaveLength(6);
    for (const { exercises } of MODULES) expect(exercises).toHaveLength(3);
    expect(new Set(EXERCISES.map((exercise) => exercise.id)).size).toBe(18);
  });

  it("finds an exercise and its page", () => {
    expect(findExercise("easy-no")?.module.id).toBe("repair");
    expect(findExercise("nope")).toBeUndefined();
    expect(exercisePath("easy-no")).toBe("/growth/repair/easy-no");
  });
});

describe("progress", () => {
  it("counts an exercise once, however often it's done, and never takes it away", () => {
    const progress = moduleProgress([
      done("cool-down", "2020-01-01T00:00:00.000Z"),
      done("cool-down", "2026-01-01T00:00:00.000Z"),
      done("second-look", "2026-01-02T00:00:00.000Z"),
      done("an-exercise-we-removed", "2026-01-03T00:00:00.000Z"),
    ]);
    expect(progress.find((entry) => entry.module === "emotions")).toEqual({
      module: "emotions",
      tried: 2,
      total: 3,
    });
    expect(progress.reduce((sum, entry) => sum + entry.tried, 0)).toBe(2);
  });

  it("offers a check-in after a week, and says no more than when the last one was", () => {
    // Local times, as the person would see them. Months count from 0, so 5 is June.
    const checkIn = (date: Date): CheckIn => ({
      id: date.toISOString(),
      at: date.toISOString(),
      habits: {},
      note: "",
    });
    const checkIns = [checkIn(new Date(2026, 5, 1, 22)), checkIn(new Date(2026, 4, 1, 20))];
    const status = (now: Date) => checkInStatus(checkIns, now);
    expect(checkInStatus([], new Date())).toEqual({ last: null, daysAgo: null, ready: true });
    expect(status(new Date(2026, 5, 1, 23))).toMatchObject({ daysAgo: 0, ready: false });
    expect(status(new Date(2026, 5, 2, 8))).toMatchObject({ daysAgo: 1, ready: false });
    expect(status(new Date(2026, 5, 7, 23))).toMatchObject({ daysAgo: 6, ready: false });
    expect(status(new Date(2026, 5, 8, 8))).toMatchObject({ daysAgo: 7, ready: true });
    // A clock that was set back must not produce negative days.
    expect(status(new Date(2026, 4, 20, 20))).toMatchObject({ daysAgo: 0, ready: false });
  });

  it("counts days across the weekend the clocks change", () => {
    const at = new Date(2026, 2, 28, 12).toISOString();
    const status = checkInStatus([{ id: at, at, habits: {}, note: "" }], new Date(2026, 2, 30, 9));
    expect(status.daysAgo).toBe(2);
  });

  it("lists experiments without a result, newest first", () => {
    const experiment = (id: string, finished: boolean): Experiment => ({
      id,
      createdAt: `2026-06-0${id}T09:00:00.000Z`,
      situation: "",
      action: "",
      expectation: "",
      outcome: finished
        ? { at: "2026-06-09T09:00:00.000Z", happened: "", compared: "same", takeaway: "" }
        : null,
    });
    const open = openExperiments([experiment("1", false), experiment("2", true), experiment("3", false)]);
    expect(open.map((entry) => entry.id)).toEqual(["3", "1"]);
  });
});

describe("suggestions from scores", () => {
  const suggested = (raws: number[]) =>
    suggestFromScores(latestScores([sd4(raws)], live)).map(({ pattern }) => pattern);

  it("follows scores that may go with a pattern", () => {
    expect(suggested([5, 1, 1, 1])).toEqual(["manipulation"]);
    expect(suggested([1, 5, 1, 5])).toEqual(["entitlement", "spite"]);
  });

  it("suggests nothing for low scores or without any", () => {
    expect(suggested([1, 1, 1, 1])).toEqual([]);
    expect(suggestFromScores(new Map())).toEqual([]);
  });
});
