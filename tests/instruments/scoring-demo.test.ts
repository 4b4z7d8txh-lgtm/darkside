import { describe, expect, it } from "vitest";
import { readPrimary } from "@/lib/instruments/interpret";
import { summarise } from "@/lib/instruments/registry";
import { scoreInstrument } from "@/lib/instruments/scoring";
import { answerInOrder, itemIdsOf, loadInstrument, rawScore } from "../support/instruments";

/** Answers for each scale, the average after reversing, and the distance from the made-up norm. */
type Worked = Record<string, { answers: number[]; mean: number; z: number | null }>;

function expectWorked(id: string, worked: Worked) {
  const instrument = loadInstrument(id);
  expect(instrument.subscales.map((scale) => scale.id).toSorted()).toEqual(
    Object.keys(worked).toSorted(),
  );
  const answers = Object.assign(
    {},
    ...Object.entries(worked).map(([scale, { answers: given }]) =>
      answerInOrder(itemIdsOf(instrument, scale), given),
    ),
  );
  const scores = scoreInstrument(instrument, answers, "demo");
  for (const [scale, { mean, z }] of Object.entries(worked)) {
    const raw = rawScore(scores, scale);
    expect(raw, scale).toBeCloseTo(mean, 10);
    const reading = readPrimary(summarise(instrument), scale, raw ?? 0);
    if (z === null) expect(reading, scale).toBeNull();
    else expect(reading?.z, scale).toBeCloseTo(z, 3);
  }
}

describe("demo questionnaires, worked by hand", () => {
  it("scores the traits, each with one reversed statement", () => {
    expectWorked("demo-traits", {
      // 4 + 3 + (6 − 2) = 11.  z = (3.6667 − 2.9) / 0.7 = 1.0952
      machiavellianism: { answers: [4, 3, 2], mean: 11 / 3, z: 1.0952 },
      // 2 + 3 + (6 − 4) = 7.  z = (2.3333 − 2.7) / 0.72 = −0.5093
      narcissism: { answers: [2, 3, 4], mean: 7 / 3, z: -0.5093 },
      // 1 + 2 + (6 − 5) = 4.  z = (1.3333 − 2.0) / 0.66 = −1.0101
      psychopathy: { answers: [1, 2, 5], mean: 4 / 3, z: -1.0101 },
      // 5 + 3 + (6 − 1) = 13.  z = (4.3333 − 2.3) / 0.8 = 2.5417
      sadism: { answers: [5, 3, 1], mean: 13 / 3, z: 2.5417 },
    });
  });

  it("scores the questionnaire without a comparison group", () => {
    // 5 + 4 + 3 + (6 − 2) + (6 − 1) + (6 − 4) = 23, and there is no norm to compare it with.
    expectWorked("demo-no-norms", {
      "dark-core": { answers: [5, 4, 3, 2, 1, 4], mean: 23 / 6, z: null },
    });
  });

  it("scores the everyday habits, each with one reversed statement", () => {
    expectWorked("demo-impact", {
      // 4 + (6 − 3) = 7.  z = (3.5 − 4.1) / 0.72 = −0.8333
      morality: { answers: [4, 3], mean: 3.5, z: -0.8333 },
      // 5 + (6 − 1) = 10.  z = (5 − 4.1) / 0.64 = 1.4063
      altruism: { answers: [5, 1], mean: 5, z: 1.4063 },
      // 2 + (6 − 2) = 6.  z = (3 − 3.7) / 0.87 = −0.8046
      cooperation: { answers: [2, 2], mean: 3, z: -0.8046 },
      // 3 + (6 − 4) = 5.  z = (2.5 − 3.1) / 0.84 = −0.7143
      modesty: { answers: [3, 4], mean: 2.5, z: -0.7143 },
      // 1 + (6 − 5) = 2.  z = (1 − 3.7) / 0.78 = −3.4615
      sympathy: { answers: [1, 5], mean: 1, z: -3.4615 },
    });
  });
});
