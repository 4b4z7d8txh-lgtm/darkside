import { describe, expect, it } from "vitest";
import { InstrumentBlockedError } from "@/lib/instruments/gate";
import { readAll, readPrimary } from "@/lib/instruments/interpret";
import { summarise } from "@/lib/instruments/registry";
import { PLACEHOLDER, type Answers, type InstrumentFile } from "@/lib/instruments/schema";
import { scoreInstrument } from "@/lib/instruments/scoring";
import {
  answerAll,
  answerInOrder,
  itemIdsOf,
  loadInstrument,
  rawScore,
} from "../support/instruments";

/** One scale worked by hand: the answers given, and the sum after reversing. */
interface Worked {
  scale: string;
  answers: number[];
  sum: number;
  z: number;
}

function scoreWorked(instrument: InstrumentFile, worked: Worked[]) {
  const answers: Answers = Object.assign(
    {},
    ...worked.map((w) => answerInOrder(itemIdsOf(instrument, w.scale), w.answers)),
  );
  return scoreInstrument(instrument, answers, "live");
}

function expectWorked(instrument: InstrumentFile, worked: Worked[]) {
  const scores = scoreWorked(instrument, worked);
  for (const { scale, answers, sum, z } of worked) {
    const raw = rawScore(scores, scale);
    expect(raw, scale).toBeCloseTo(sum / answers.length, 10);
    expect(readPrimary(summarise(instrument), scale, raw ?? 0)?.z, scale).toBeCloseTo(z, 3);
  }
}

describe("SD4, worked by hand", () => {
  const sd4 = loadInstrument("sd4");

  it("has seven items per trait and reverses none", () => {
    expect(sd4.subscales.map((s) => s.itemIds.length)).toEqual([7, 7, 7, 7]);
    expect(sd4.items.filter((i) => i.reverse)).toEqual([]);
  });

  it("averages the answers and compares them with Canadian students", () => {
    expectWorked(sd4, [
      // 4+3+5+2+4+5+3 = 26.  z = (26 − 22.53) / 5.04 = 0.6885
      { scale: "machiavellianism", answers: [4, 3, 5, 2, 4, 5, 3], sum: 26, z: 0.6885 },
      // 2+2+1+3+2+1+2 = 13.  z = (13 − 20.03) / 5.22 = −1.3467
      { scale: "narcissism", answers: [2, 2, 1, 3, 2, 1, 2], sum: 13, z: -1.3467 },
      // 1+2+1+3+1+2+1 = 11.  z = (11 − 14.11) / 5.18 = −0.6004
      { scale: "psychopathy", answers: [1, 2, 1, 3, 1, 2, 1], sum: 11, z: -0.6004 },
      // 3+4+2+3+2+1+2 = 17.  z = (17 − 16.64) / 5.93 = 0.0607
      { scale: "sadism", answers: [3, 4, 2, 3, 2, 1, 2], sum: 17, z: 0.0607 },
    ]);
  });

  it("works out the band for Machiavellianism", () => {
    // SEM = 5.04 × √(1 − .79) = 2.3096. Band = 26 ± 1.96 × 2.3096 = 21.473 to 30.527.
    // Divided by 7 items: 3.0676 to 4.3610. z = 0.6885 is the 75.4th percentile.
    const reading = readPrimary(summarise(sd4), "machiavellianism", 26 / 7);
    expect(reading?.low).toBeCloseTo(3.0676, 4);
    expect(reading?.high).toBeCloseTo(4.361, 4);
    expect(reading?.percentile).toBeCloseTo(75.44, 1);
  });

  it("compares sadism with a Canadian and a UK group", () => {
    const readings = readAll(summarise(sd4), "sadism", 2);
    expect(readings.map((r) => r.norm.sample.country)).toEqual(["Canada", "United Kingdom"]);
    // UK: 7 × 2 = 14, (14 − 18.79) ÷ 5.27 = −0.909, which is the 18.2nd percentile.
    // Error: 1.96 × 5.27 × √(1 − .75) = 5.165, so 8.835 to 19.165, or 1.262 to 2.738 per item.
    const uk = readings[1]!;
    expect(uk.percentile).toBeCloseTo(18.17, 1);
    expect(uk.low).toBeCloseTo(1.262, 2);
    expect(uk.high).toBeCloseTo(2.738, 2);
  });
});

describe("D16, worked by hand", () => {
  const d16 = loadInstrument("d16");
  // Items 1, 3, 5, 7, 9, 13, 14 and 16 are reversed (6 − answer).
  //   item     1  2  3  4  5  6  7  8  9 10 11 12 13 14 15 16
  //   answer   4  2  5  1  4  2  3  3  5  2  1  1  4  5  1  2
  //   scored   2  2  1  1  2  2  3  3  1  2  1  1  2  1  1  4  = 29, and 29 / 16 = 1.8125
  const answers = answerInOrder(
    itemIdsOf(d16, "dark-core"),
    [4, 2, 5, 1, 4, 2, 3, 3, 5, 2, 1, 1, 4, 5, 1, 2],
  );

  it("reverses eight of its sixteen items", () => {
    expect(d16.items.filter((i) => i.reverse).map((i) => i.number)).toEqual([
      1, 3, 5, 7, 9, 13, 14, 16,
    ]);
  });

  it("averages the sixteen items after reversing", () => {
    expect(rawScore(scoreInstrument(d16, answers, "live"), "dark-core")).toBe(1.8125);
  });

  it("reads the score against both published groups", () => {
    // US:    z = (1.8125 − 2.17) / 0.74 = −0.4831, the 31.5th percentile
    //        SEM = 0.74 × √(1 − .90) = 0.2340. Band = 1.8125 ± 0.4587 = 1.354 to 2.271
    // World: z = (1.8125 − 2.52) / 0.74 = −0.9561
    const [us, world] = readAll(summarise(d16), "dark-core", 1.8125);
    expect(us?.z).toBeCloseTo(-0.4831, 4);
    expect(us?.percentile).toBeCloseTo(31.45, 1);
    expect(us?.low).toBeCloseTo(1.3538, 3);
    expect(us?.high).toBeCloseTo(2.2712, 3);
    expect(world?.z).toBeCloseTo(-0.9561, 4);
  });

  it("lands in the middle when someone agrees with everything", () => {
    // Eight 5s and eight reversed 5s (1 each): 48 / 16 = 3.
    expect(rawScore(scoreInstrument(d16, answerAll(d16, 5), "live"), "dark-core")).toBe(3);
  });
});

describe("D70, worked by hand", () => {
  const d70 = loadInstrument("d70");
  const answer = (positive: number, reversed: number): Answers =>
    Object.fromEntries(d70.items.map((i) => [i.id, i.reverse ? reversed : positive]));

  it("is half reversed", () => {
    expect(d70.items).toHaveLength(70);
    expect(d70.items.filter((i) => i.reverse)).toHaveLength(35);
  });

  it("averages the seventy items after reversing", () => {
    // 35 answers of 2, and 35 reversed answers of 4 (2 each): 140 / 70 = 2.
    const answers = answer(2, 4);
    expect(rawScore(scoreInstrument(d70, answers, "live"), "dark-core")).toBe(2);
    // Ten of the positive items move from 2 to 4, which adds 20: 160 / 70 = 2.2857.
    for (const item of d70.items.filter((i) => !i.reverse).slice(0, 10)) answers[item.id] = 4;
    expect(rawScore(scoreInstrument(d70, answers, "live"), "dark-core")).toBeCloseTo(160 / 70, 10);
  });

  it("contains every D16 item with the same wording and key", () => {
    const byId = new Map(d70.items.map((item) => [item.id, item]));
    for (const item of loadInstrument("d16").items) {
      expect(byId.get(item.id)).toMatchObject({ text: item.text, reverse: item.reverse });
    }
  });
});

describe("D35, which has two unconfirmed items", () => {
  const d35 = loadInstrument("d35");

  it("refuses to score live", () => {
    expect(() => scoreInstrument(d35, answerAll(d35, 3), "live")).toThrow(InstrumentBlockedError);
  });

  it("will score correctly once the two items are filled in", () => {
    const missing = d35.items.filter((item) => item.text.includes(PLACEHOLDER));
    expect(missing).toHaveLength(2);
    expect(missing.every((item) => item.reverse)).toBe(true);

    const completed: InstrumentFile = {
      ...d35,
      itemTextSource: { ...d35.itemTextSource, status: "verified" },
      items: d35.items.map((item) =>
        item.text.includes(PLACEHOLDER) ? { ...item, text: `Stand-in ${item.number}` } : item,
      ),
    };
    // 18 positive answers of 3, and 17 reversed answers of 4 (2 each): (54 + 34) / 35 = 2.5143.
    const answers = Object.fromEntries(completed.items.map((i) => [i.id, i.reverse ? 4 : 3]));
    const raw = rawScore(scoreInstrument(completed, answers, "live"), "dark-core");
    expect(raw).toBeCloseTo(88 / 35, 10);
  });
});

describe("How you treat people (IPIP facets), worked by hand", () => {
  const ipip = loadInstrument("ipip-impact");

  it("averages each habit after reversing", () => {
    expectWorked(ipip, [
      // 9, 39, 69, 99, all reversed: 4+5+5+3 = 17.  z = (17 − 16.63) / 2.88 = 0.1285
      { scale: "morality", answers: [2, 1, 1, 3], sum: 17, z: 0.1285 },
      // 14, 44, 74R, 104R: 4+4+4+3 = 15.  z = (15 − 16.72) / 2.56 = −0.6719
      { scale: "altruism", answers: [4, 4, 2, 3], sum: 15, z: -0.6719 },
      // 19, 49, 79, 109, all reversed: 3+2+1+4 = 10.  z = (10 − 15.10) / 3.49 = −1.4613
      { scale: "cooperation", answers: [3, 4, 5, 2], sum: 10, z: -1.4613 },
      // 24, 54, 84, 114, all reversed: 3+2+2+4 = 11.  z = (11 − 12.34) / 3.35 = −0.4
      { scale: "modesty", answers: [3, 4, 4, 2], sum: 11, z: -0.4 },
      // 29, 59, 89R, 119R: 4+5+5+4 = 18.  z = (18 − 15.03) / 3.10 = 0.9581
      { scale: "sympathy", answers: [4, 5, 1, 2], sum: 18, z: 0.9581 },
    ]);
  });

  it("admits when a short scale can't settle the level", () => {
    // Cooperation 10: SEM = 3.49 × √(1 − .69) = 1.9431. Band = 10 ± 3.8086 = 6.19 to 13.81.
    // The top of the band is z = −0.37, so "typical" can't be ruled out.
    const reading = readPrimary(summarise(ipip), "cooperation", 10 / 4);
    expect(reading?.level).toBe("lower");
    expect(reading?.possibleLevels).toEqual(["lower", "typical"]);
  });
});

describe("Mini-IPIP, worked by hand", () => {
  it("averages each trait after reversing", () => {
    expectWorked(loadInstrument("mini-ipip"), [
      // 1, 6R, 11, 16R: 4+4+3+4 = 15.  z = (15 − 14.08) / 3.50 = 0.2629
      { scale: "extraversion", answers: [4, 2, 3, 2], sum: 15, z: 0.2629 },
      // 2, 7R, 12, 17R: 5+5+4+5 = 19.  z = (19 − 16.96) / 2.71 = 0.7528
      { scale: "agreeableness", answers: [5, 1, 4, 1], sum: 19, z: 0.7528 },
      // 3, 8R, 13, 18R: 3+2+3+3 = 11.  z = (11 − 16.56) / 2.74 = −2.0292
      { scale: "conscientiousness", answers: [3, 4, 3, 3], sum: 11, z: -2.0292 },
      // 4, 9R, 14, 19R: 2+2+2+2 = 8.   z = (8 − 10.62) / 3.32 = −0.7892
      { scale: "neuroticism", answers: [2, 4, 2, 4], sum: 8, z: -0.7892 },
      // 5, 10R, 15R, 20R: 4+3+4+5 = 16. z = (16 − 13.99) / 3.24 = 0.6204
      { scale: "intellect", answers: [4, 3, 2, 1], sum: 16, z: 0.6204 },
    ]);
  });
});
