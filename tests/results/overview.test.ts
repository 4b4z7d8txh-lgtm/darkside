import { describe, expect, it } from "vitest";
import { summarise } from "@/lib/instruments/registry";
import type { InstrumentFile } from "@/lib/instruments/schema";
import { buildOverview } from "@/lib/results/overview";
import { readResult } from "@/lib/results/reading";
import { finishDraft, newDraft } from "@/lib/session/questionnaire";
import type { Answers } from "@/lib/instruments/schema";
import { answerAll, loadInstrument } from "../support/instruments";

const now = new Date("2026-05-04T10:00:00.000Z");

function scalesFor(instrument: InstrumentFile, answers: Answers) {
  const draft = { ...newDraft(instrument, 1, now), answers };
  const result = finishDraft(instrument, draft, "live", "00000000-0000-4000-8000-000000000000", now);
  return readResult(result, summarise(instrument));
}

describe("scales side by side", () => {
  it("uses positions out of 100 when every scale has a comparison group", () => {
    const sd3 = loadInstrument("sd3");
    const overview = buildOverview(scalesFor(sd3, answerAll(sd3, 3)));
    expect(overview).toMatchObject({ unit: "percentile", min: 0, max: 100 });
    expect(overview?.rows.map((row) => row.construct)).toEqual([
      "machiavellianism",
      "narcissism",
      "psychopathy",
    ]);
    for (const row of overview!.rows) {
      expect(row.low!).toBeLessThanOrEqual(row.value);
      expect(row.high!).toBeGreaterThanOrEqual(row.value);
      expect(row.low!).toBeGreaterThanOrEqual(1);
      expect(row.high!).toBeLessThanOrEqual(99);
    }
  });

  it("falls back to the questionnaire's own scale when one comparison is missing", () => {
    const sd3 = loadInstrument("sd3");
    const partial = { ...sd3, norms: sd3.norms.filter((norm) => norm.subscaleId !== "narcissism") };
    const overview = buildOverview(scalesFor(partial, answerAll(partial, 4)));
    expect(overview).toMatchObject({ unit: "raw", min: 1, max: 5 });
    expect(overview?.rows.every((row) => row.low === null)).toBe(true);
  });

  it("leaves out scales without a score", () => {
    const sd4 = loadInstrument("sd4");
    const skipped = sd4.subscales[0]!.itemIds[0]!;
    const overview = buildOverview(scalesFor(sd4, { ...answerAll(sd4, 2), [skipped]: null }));
    expect(overview?.rows).toHaveLength(3);
  });

  it("isn't drawn for a single score", () => {
    const d16 = loadInstrument("d16");
    expect(buildOverview(scalesFor(d16, answerAll(d16, 2)))).toBeNull();
  });
});
