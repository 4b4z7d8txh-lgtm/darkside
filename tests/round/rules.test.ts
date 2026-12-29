import { describe, expect, it } from "vitest";
import {
  averageTotals,
  expiryFor,
  lastDay,
  MIN_ANSWERS,
  plausible,
  toTotals,
} from "@/lib/round/rules";
import { getObserverForm } from "@/lib/round/form";

const scales = [
  { id: "kind", itemCount: 4 },
  { id: "fair", itemCount: 4 },
];

describe("averages", () => {
  it("averages totals per statement, worked out by hand", () => {
    // kind: (20 + 16 + 12) / 3 = 16, over 4 statements = 4.0
    // fair: (17 + 16 + 12) / 3 = 15, over 4 statements = 3.75, rounded to 3.8
    const answers = [
      { kind: 20, fair: 17 },
      { kind: 16, fair: 16 },
      { kind: 12, fair: 12 },
    ];
    expect(averageTotals(scales, answers)).toEqual({ kind: 4, fair: 3.8 });
  });

  it("leaves out people who couldn't judge, and scales too few could judge", () => {
    // kind: (4 + 4 + 10) / 3 = 6, over 4 statements = 1.5. fair: only two answers.
    const answers = [
      { kind: 4, fair: null },
      { kind: null, fair: 20 },
      { kind: 4, fair: 8 },
      { kind: 10, fair: null },
    ];
    expect(averageTotals(scales, answers)).toEqual({ kind: 1.5, fair: null });
  });

  it("never shows anything below three people", () => {
    expect(MIN_ANSWERS).toBe(3);
    expect(averageTotals(scales, [])).toEqual({ kind: null, fair: null });
    expect(averageTotals(scales, [{ kind: 20, fair: 20 }, { kind: 20, fair: 20 }])).toEqual({
      kind: null,
      fair: null,
    });
  });
});

describe("the end of a round", () => {
  it("is a date without a time, 30 days after the day it started", () => {
    for (const start of ["2026-12-29T00:00:00.000Z", "2026-12-29T23:59:59.999Z"]) {
      const expiresAt = expiryFor(new Date(start));
      expect(expiresAt.toISOString()).toBe("2027-01-29T00:00:00.000Z");
      expect(lastDay(expiresAt)).toBe("2027-01-28");
    }
  });
});

describe("totals", () => {
  it("come from average scores without rounding errors", () => {
    expect(
      toTotals([
        { subscaleId: "kind", raw: 4.25, answered: 4, total: 4 },
        { subscaleId: "odd", raw: 10 / 3, answered: 3, total: 3 },
        { subscaleId: "fair", raw: null, answered: 3, total: 4 },
      ]),
    ).toEqual({ kind: 17, odd: 10, fair: null });
  });

  it("are only accepted when the form could have produced them", () => {
    const form = getObserverForm();
    if (!form) throw new Error("The observer form should be available.");
    const good = { morality: 4, altruism: 20, cooperation: 12, modesty: null, sympathy: 9 };
    expect(plausible(form, good)).toBe(true);
    expect(plausible(form, { ...good, morality: 3 })).toBe(false);
    expect(plausible(form, { ...good, altruism: 21 })).toBe(false);
    expect(plausible(form, { ...good, extra: 5 })).toBe(false);
    const { sympathy: _sympathy, ...incomplete } = good;
    expect(plausible(form, incomplete)).toBe(false);
    expect(plausible(form, { ...incomplete, other: 5 })).toBe(false);
    const empty = Object.fromEntries(Object.keys(good).map((id) => [id, null]));
    expect(plausible(form, empty)).toBe(false);
  });
});
