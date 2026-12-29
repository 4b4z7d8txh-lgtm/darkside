import { describe, expect, it } from "vitest";
import { SAMPLE_RESULT, sampleState } from "@/content/en-GB/demo";
import { findExercise, MODULE_IDS } from "@/lib/growth/modules";
import { getInstrument, summarise } from "@/lib/instruments/registry";
import { readResult } from "@/lib/results/reading";
import { compareRound, ownResult } from "@/lib/round/compare";
import { MAX_ANSWERS, MIN_ANSWERS, OBSERVED } from "@/lib/round/rules";
import { closedRounds, onServer } from "@/lib/round/state";
import { countSaved, hasConsent, storeSchema } from "@/lib/store/schema";

const now = new Date("2026-12-29T12:00:00.000Z");
const sample = sampleState(now);

describe("sample data for the demo", () => {
  it("is a document the app can read, with something for every page", () => {
    expect(storeSchema.parse(sample)).toEqual(sample);
    expect(hasConsent(sample)).toBe(true);
    expect(countSaved(sample).map(([kind]) => kind)).toEqual([
      "results",
      "done",
      "entries",
      "experiments",
      "checkIns",
      "rounds",
    ]);
    expect(sample.results.map(({ id }) => id)).toContain(SAMPLE_RESULT);
  });

  it("only uses demo questionnaires, with scores they can really give", () => {
    for (const result of sample.results) {
      const instrument = getInstrument(result.instrumentId);
      if (!instrument) throw new Error(`${result.instrumentId} doesn't exist.`);
      expect(instrument.mode).toBe("demo");
      expect(result.instrumentVersion).toBe(instrument.version);
      const { min, max } = instrument.responseScale;
      expect(result.scores.map(({ subscaleId }) => subscaleId)).toEqual(
        instrument.subscales.map(({ id }) => id),
      );
      result.scores.forEach(({ raw, answered, total }, i) => {
        expect(total).toBe(instrument.subscales[i]?.itemIds.length);
        expect(answered === total).toBe(raw !== null);
        if (raw === null) return;
        expect(raw).toBeGreaterThanOrEqual(min);
        expect(raw).toBeLessThanOrEqual(max);
        // A mean of whole answers: times the number of statements it's a whole number again.
        expect(raw * total).toBeCloseTo(Math.round(raw * total), 9);
      });
      const skipped = result.scores.reduce((sum, { answered, total }) => sum + total - answered, 0);
      expect(result.quality.skipped).toBe(skipped);
      expect(result.quality.flags.includes("skipped")).toBe(skipped > 0);
      expect(result.quality.attentionTotal).toBe(instrument.attentionChecks.length);
      const slowEnough = (result.quality.secondsPerItem ?? 0) >= instrument.quality.minSecondsPerItem;
      expect(result.quality.flags.includes("fast")).toBe(!slowEnough);
    }
  });

  it("shows a round with a gap in each direction, and nothing on a server", () => {
    const [round] = closedRounds(sample);
    if (!round) throw new Error("There is no round.");
    expect(round.answered).toBeGreaterThanOrEqual(MIN_ANSWERS);
    expect(round.answered).toBeLessThanOrEqual(MAX_ANSWERS);
    expect(onServer(sample)).toEqual([]);
    const instrument = getInstrument(OBSERVED.demo);
    if (!instrument) throw new Error("The demo form is missing.");
    const own = ownResult(sample.results, instrument.id, round.closed.at);
    const rows = compareRound(summarise(instrument), round.closed.averages, own);
    expect(rows.map(({ gap }) => gap)).toEqual(["lower", "close", "higher", "close", "close"]);
  });

  it("has one result with a comparison group and one without", () => {
    const readings = sample.results.map((result) => {
      const instrument = getInstrument(result.instrumentId)!;
      return readResult(result, summarise(instrument)).some((scale) => scale.reading !== null);
    });
    expect(new Set(readings)).toEqual(new Set([true, false]));
  });

  it("marks everything written as made up", () => {
    const { entries, experiments, checkIns, done } = sample.growth;
    const texts = [
      ...entries.flatMap(({ parts }) => parts.map(({ text }) => text)),
      ...experiments.flatMap(({ situation, action, expectation, outcome }) => [
        situation,
        action,
        expectation,
        ...(outcome ? [outcome.happened, outcome.takeaway] : []),
      ]),
      ...checkIns.map(({ note }) => note).filter(Boolean),
    ];
    expect(texts.length).toBeGreaterThan(10);
    expect(texts.filter((text) => !text.startsWith("Demo: "))).toEqual([]);
    for (const { exercise } of done) expect(findExercise(exercise)).toBeDefined();
    for (const { habits } of checkIns) expect(Object.keys(habits)).toEqual([...MODULE_IDS]);
  });
});
