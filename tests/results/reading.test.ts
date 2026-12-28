import { describe, expect, it } from "vitest";
import { getConstruct } from "@/content";
import { getInstruments, summarise } from "@/lib/instruments/registry";
import { safeNext } from "@/lib/next-path";
import { inHundred, readResult, summariseLevel } from "@/lib/results/reading";
import { finishDraft, newDraft } from "@/lib/session/questionnaire";
import { answerAll, loadInstrument } from "../support/instruments";

const now = new Date("2026-05-04T10:00:00.000Z");

describe("level summary", () => {
  it.each([
    [["lower"], "lower"],
    [["typical"], "typical"],
    [["higher"], "higher"],
    [["lower", "typical"], "lower-typical"],
    [["typical", "higher"], "typical-higher"],
    [["lower", "typical", "higher"], "unclear"],
  ] as const)("%j reads as %s", (possibleLevels, expected) => {
    expect(summariseLevel({ possibleLevels: [...possibleLevels] })).toBe(expected);
  });
});

describe("people in a hundred", () => {
  it("never claims someone is above or below everybody", () => {
    expect([0, 0.2, 49.6, 99.7, 100].map(inHundred)).toEqual([1, 1, 50, 99, 99]);
  });
});

describe("reading a saved result", () => {
  it("joins scores with the scale's range and comparison group", () => {
    const sd3 = loadInstrument("sd3");
    const draft = { ...newDraft(sd3, 1, now), answers: answerAll(sd3, 3) };
    const result = finishDraft(sd3, draft, "live", "00000000-0000-4000-8000-000000000000", now);
    const scales = readResult(result, summarise(sd3));
    expect(scales.map((scale) => scale.raw)).toEqual([3, 3, 3]);
    expect(scales[0]).toMatchObject({ min: 1, max: 5, itemCount: 9 });
    expect(scales[0]?.reading?.norm.sample.country).toBeTruthy();
  });

  it("shows no reading for a scale with a skipped statement", () => {
    const sd3 = loadInstrument("sd3");
    const answers = { ...answerAll(sd3, 3), [sd3.items[0]!.id]: null };
    const draft = { ...newDraft(sd3, 1, now), answers };
    const result = finishDraft(sd3, draft, "live", "00000000-0000-4000-8000-000000000000", now);
    const [first, second] = readResult(result, summarise(sd3));
    expect(first).toMatchObject({ raw: null, reading: null, answered: 8, total: 9 });
    expect(second?.raw).toBe(3);
  });
});

describe("plain-language text", () => {
  it("exists for every scale of every questionnaire", () => {
    for (const instrument of getInstruments()) {
      for (const subscale of instrument.subscales) {
        expect(getConstruct(subscale.construct).title).toBeTruthy();
      }
    }
  });
});

describe("where to go after agreeing to the terms", () => {
  it("accepts questionnaire pages only", () => {
    expect(safeNext("/assess/d16")).toBe("/assess/d16");
    for (const value of [undefined, "https://evil.example", "//evil.example", "/assess/../x", ["/assess"]]) {
      expect(safeNext(value)).toBe("/assess");
    }
  });
});
