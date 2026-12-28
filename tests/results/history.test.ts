import { describe, expect, it } from "vitest";
import { summarise } from "@/lib/instruments/registry";
import { buildSeries, groupResults } from "@/lib/results/history";
import type { Result } from "@/lib/store/schema";
import { loadInstrument } from "../support/instruments";

const d16 = summarise(loadInstrument("d16"));
const sd3 = summarise(loadInstrument("sd3"));
const d70 = summarise(loadInstrument("d70"));

function result(
  instrument: typeof d16,
  day: string,
  raws: (number | null)[],
  overrides: Partial<Result> = {},
): Result {
  return {
    id: `${instrument.id}-${day}`,
    instrumentId: instrument.id,
    instrumentVersion: instrument.version,
    completedAt: `${day}T09:00:00.000Z`,
    scores: instrument.subscales.map((subscale, i) => ({
      subscaleId: subscale.id,
      raw: raws[i] ?? null,
      answered: subscale.itemCount,
      total: subscale.itemCount,
    })),
    quality: {
      flags: [],
      secondsPerItem: 5,
      attentionMissed: 0,
      attentionTotal: 0,
      skipped: 0,
    },
    supportTopics: [],
    ...overrides,
  };
}

describe("grouping results", () => {
  it("puts the latest questionnaire and the latest result first", () => {
    const groups = groupResults(
      [
        result(d16, "2026-01-01", [2]),
        result(sd3, "2026-02-01", [3, 3, 3]),
        result(d16, "2026-03-01", [2.5]),
      ],
      [d16, sd3],
    );
    expect(groups.map((group) => group.instrumentId)).toEqual(["d16", "sd3"]);
    expect(groups[0]?.results.map((r) => r.id)).toEqual(["d16-2026-03-01", "d16-2026-01-01"]);
    expect(groups[0]?.series).toHaveLength(1);
    expect(groups[1]?.series).toEqual([]);
  });

  it("keeps results from a questionnaire that is no longer offered", () => {
    const [group] = groupResults([result(d16, "2026-01-01", [2])], []);
    expect(group).toMatchObject({ instrument: undefined, series: [] });
  });
});

describe("change between two results", () => {
  // D16: SD 0.74, reliability 0.90. Error for one score: 0.74 × √0.10 = 0.2340.
  // Smallest difference beyond error: 1.96 × √2 × 0.2340 = 0.6486.
  it("treats a small difference as noise", () => {
    const [series] = buildSeries(
      [result(d16, "2026-01-01", [2]), result(d16, "2026-02-01", [2.6])],
      d16,
    );
    expect(series?.sinceLast?.threshold).toBeCloseTo(0.6486, 3);
    expect(series?.sinceLast).toMatchObject({ direction: "up", beyondError: false });
    expect(series?.sinceFirst).toBeNull();
  });

  it("notices a difference larger than error would usually give", () => {
    const [series] = buildSeries(
      [
        result(d16, "2026-03-01", [1.9]),
        result(d16, "2026-01-01", [2.7]),
        result(d16, "2026-02-01", [2.3]),
      ],
      d16,
    );
    expect(series?.points.map((point) => point.raw)).toEqual([2.7, 2.3, 1.9]);
    expect(series?.sinceLast).toMatchObject({ direction: "down", beyondError: false });
    expect(series?.sinceFirst).toMatchObject({ direction: "down", beyondError: true });
  });

  it("never compares two versions of a questionnaire", () => {
    const old = result(d16, "2026-01-01", [2], { instrumentVersion: "0.9.0" });
    expect(buildSeries([old, result(d16, "2026-02-01", [3])], d16)).toEqual([]);
  });

  it("makes no claim about change without a published spread", () => {
    const [series] = buildSeries(
      [result(d70, "2026-01-01", [2]), result(d70, "2026-02-01", [4])],
      d70,
    );
    expect(series).toMatchObject({ typical: null, sinceLast: null });
    expect(series?.points[0]).toMatchObject({ low: null, high: null });
  });

  it("puts added-up scores on their own axis, one mark per point on the answer scale", () => {
    const meos = summarise(loadInstrument("meos-sf"));
    const [worsen] = buildSeries(
      [
        result(meos, "2026-01-01", [18, 20, 20, 20, 20]),
        result(meos, "2026-02-01", [11, 20, 20, 20, 20]),
      ],
      meos,
    );
    expect(worsen).toMatchObject({ min: 6, max: 30, ticks: [6, 12, 18, 24, 30], digits: 0 });
    // Smallest difference beyond error: 1.96 × √2 × 3.92 × √(1 − .79) = 4.979 points.
    expect(worsen?.sinceLast?.threshold).toBeCloseTo(4.979, 2);
    expect(worsen?.sinceLast).toMatchObject({ direction: "down", beyondError: true });
  });

  it("skips scales that weren't scored both times", () => {
    const series = buildSeries(
      [result(sd3, "2026-01-01", [3, null, 2]), result(sd3, "2026-02-01", [3, 3, 2])],
      sd3,
    );
    expect(series.map((s) => s.subscaleId)).toEqual(["machiavellianism", "psychopathy"]);
  });
});
