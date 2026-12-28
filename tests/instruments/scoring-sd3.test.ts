import { describe, expect, it } from "vitest";
import { readPrimary } from "@/lib/instruments/interpret";
import { summarise } from "@/lib/instruments/registry";
import { reverseAnswer, scoreInstrument } from "@/lib/instruments/scoring";
import {
  answerAll,
  answerInOrder,
  itemIdsOf,
  loadInstrument,
  rawScore,
} from "../support/instruments";

const sd3 = loadInstrument("sd3");

describe("SD3 key", () => {
  it("has nine items per trait and reverses items 11, 15, 17, 20 and 25", () => {
    expect(sd3.subscales.map((s) => [s.id, s.itemIds.length])).toEqual([
      ["machiavellianism", 9],
      ["narcissism", 9],
      ["psychopathy", 9],
    ]);
    expect(sd3.items.filter((i) => i.reverse).map((i) => i.number)).toEqual([11, 15, 17, 20, 25]);
  });
});

describe("SD3 scoring, worked by hand", () => {
  // Machiavellianism, items 1–9. Nothing is reversed.
  //   4 + 2 + 3 + 4 + 3 + 1 + 4 + 2 + 4 = 27, and 27 / 9 = 3
  const mach = [4, 2, 3, 4, 3, 1, 4, 2, 4];
  // Narcissism, items 10–18. Items 11, 15 and 17 are reversed (6 − answer).
  //   answers  3  4  2  1  4  5  1  2  3
  //   scored   3  2  2  1  4  1  1  4  3  = 21, and 21 / 9 = 2.3333
  const narc = [3, 4, 2, 1, 4, 5, 1, 2, 3];
  // Psychopathy, items 19–27. Items 20 and 25 are reversed.
  //   answers  2  4  1  1  3  1  5  1  2
  //   scored   2  2  1  1  3  1  1  1  2  = 14, and 14 / 9 = 1.5556
  const psych = [2, 4, 1, 1, 3, 1, 5, 1, 2];

  const answers = {
    ...answerInOrder(itemIdsOf(sd3, "machiavellianism"), mach),
    ...answerInOrder(itemIdsOf(sd3, "narcissism"), narc),
    ...answerInOrder(itemIdsOf(sd3, "psychopathy"), psych),
  };
  const scores = scoreInstrument(sd3, answers, "live");

  it("averages each trait after reversing", () => {
    expect(rawScore(scores, "machiavellianism")).toBeCloseTo(27 / 9, 10);
    expect(rawScore(scores, "narcissism")).toBeCloseTo(21 / 9, 10);
    expect(rawScore(scores, "psychopathy")).toBeCloseTo(14 / 9, 10);
  });

  it("reads Machiavellianism against the pooled norm", () => {
    // Norm: mean 25.16, SD 6.11 on the 9–45 sum. Per item: 2.7956 and 0.6789.
    // z = (3 − 2.7956) / 0.6789 = 0.3011, which is the 61.8th percentile.
    // SEM = 0.6789 × √(1 − .71) = 0.3656. Band = 3 ± 1.96 × 0.3656 = 2.283 to 3.717.
    // In z that is −0.754 to 1.357, so it reaches from typical into higher.
    const reading = readPrimary(summarise(sd3), "machiavellianism", 3);
    expect(reading?.mean).toBeCloseTo(2.7956, 4);
    expect(reading?.sd).toBeCloseTo(0.6789, 4);
    expect(reading?.z).toBeCloseTo(0.3011, 4);
    expect(reading?.percentile).toBeCloseTo(61.83, 1);
    expect(reading?.low).toBeCloseTo(2.2834, 4);
    expect(reading?.high).toBeCloseTo(3.7166, 4);
    expect(reading?.level).toBe("typical");
    expect(reading?.possibleLevels).toEqual(["typical", "higher"]);
  });

  it("stops the band at the end of the scale", () => {
    // Psychopathy: 1.5556 − 0.659 = 0.90, which is below the lowest possible score of 1.
    const reading = readPrimary(summarise(sd3), "psychopathy", 14 / 9);
    expect(reading?.low).toBe(1);
    expect(reading?.high).toBeCloseTo(2.2147, 4);
    expect(reading?.percentile).toBeCloseTo(27.44, 1);
  });
});

describe("SD3 edge cases", () => {
  it("scores the middle answer as the middle, reversed or not", () => {
    for (const score of scoreInstrument(sd3, answerAll(sd3, 3), "live")) expect(score.raw).toBe(3);
  });

  it("does not reward agreeing with everything", () => {
    // All 5s: narcissism is six 5s and three reversed 5s (1 each): 33 / 9 = 3.6667.
    // Psychopathy is seven 5s and two 1s: 37 / 9 = 4.1111.
    const scores = scoreInstrument(sd3, answerAll(sd3, 5), "live");
    expect(rawScore(scores, "machiavellianism")).toBe(5);
    expect(rawScore(scores, "narcissism")).toBeCloseTo(33 / 9, 10);
    expect(rawScore(scores, "psychopathy")).toBeCloseTo(37 / 9, 10);
  });

  it("leaves a trait unscored when one of its questions was skipped", () => {
    const answers = { ...answerAll(sd3, 2), "sd3-26": null };
    const scores = scoreInstrument(sd3, answers, "live");
    expect(scores.find((s) => s.subscaleId === "psychopathy")).toEqual({
      subscaleId: "psychopathy",
      raw: null,
      answered: 8,
      total: 9,
    });
    expect(rawScore(scores, "machiavellianism")).toBe(2);
  });

  it("refuses answers outside the scale", () => {
    for (const bad of [0, 6, 2.5, Number.NaN]) {
      expect(() => scoreInstrument(sd3, { ...answerAll(sd3, 3), "sd3-01": bad }, "live")).toThrow(
        RangeError,
      );
    }
  });

  it("reverses around the middle of the scale", () => {
    expect([1, 2, 3, 4, 5].map((a) => reverseAnswer(a, 1, 5))).toEqual([5, 4, 3, 2, 1]);
    expect(reverseAnswer(2, 1, 7)).toBe(6);
  });
});
