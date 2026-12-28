import { describe, expect, it } from "vitest";
import ecqStudy from "@data/norm-sources/ecq-study2.json";
import samples from "@data/norm-sources/sd3-samples.json";
import { normInScoringUnit, readAll, readPrimary } from "@/lib/instruments/interpret";
import { summarise } from "@/lib/instruments/registry";
import { normalCdf, poolSamples, standardError } from "@/lib/instruments/stats";
import { loadInstrument } from "../support/instruments";

describe("normal curve", () => {
  it.each([
    [0, 0.5],
    [1, 0.8413447],
    [-1, 0.1586553],
    [1.96, 0.9750021],
    [-2.5, 0.0062097],
  ])("matches published table values at z = %s", (z, expected) => {
    expect(normalCdf(z)).toBeCloseTo(expected, 6);
  });
});

describe("standard error of measurement", () => {
  it("follows SD × √(1 − reliability)", () => {
    expect(standardError(10, 0.91)).toBeCloseTo(3, 10);
    expect(standardError(0.5, 1)).toBe(0);
  });
});

describe("SD3 pooled norms", () => {
  const sd3 = loadInstrument("sd3");
  const traits = ["machiavellianism", "narcissism", "psychopathy"] as const;

  it.each(traits)("%s matches the pooled study samples", (trait) => {
    const used = samples.samples.flatMap((s) => {
      const values = s[trait];
      return values ? [{ n: s.n, ...values }] : [];
    });
    const pooled = poolSamples(used);
    const norm = sd3.norms.find((n) => n.subscaleId === trait);
    expect(norm?.n).toBe(pooled.n);
    expect(norm?.mean).toBeCloseTo(pooled.mean, 2);
    expect(norm?.sd).toBeCloseTo(pooled.sd, 2);
  });

  it("agrees with the published total where that total is right", () => {
    const pooled = poolSamples(samples.samples.map((s) => ({ n: s.n, ...s.narcissism })));
    expect(pooled.mean).toBeCloseTo(samples.publishedSumRow.narcissism.mean, 2);
    expect(pooled.sd).toBeCloseTo(samples.publishedSumRow.narcissism.sd, 2);
  });

  it("shows why the published total can't be used for the other two", () => {
    // Dividing by everyone, including 591 people who never took these scales, gives the
    // published means. Dividing by those who did take them does not.
    for (const trait of ["machiavellianism", "psychopathy"] as const) {
      const total = samples.samples.reduce((sum, s) => sum + s.n * (s[trait]?.mean ?? 0), 0);
      expect(total / 13467).toBeCloseTo(samples.publishedSumRow[trait].mean, 1);
      expect(total / 12876 - samples.publishedSumRow[trait].mean).toBeGreaterThan(0.7);
    }
  });

  it("pools a simple example correctly", () => {
    // Two groups of two people: {1, 3} and {5, 7}. Together: mean 4, SD √(20/3) = 2.582.
    const pooled = poolSamples([
      { n: 2, mean: 2, sd: Math.SQRT2 },
      { n: 2, mean: 6, sd: Math.SQRT2 },
    ]);
    expect(pooled.mean).toBe(4);
    expect(pooled.sd).toBeCloseTo(Math.sqrt(20 / 3), 10);
  });
});

describe("ECQ averages for everyone together", () => {
  const ecq = loadInstrument("ecq");
  const scales = [
    "affective-drive",
    "cognitive-drive",
    "cognitive-ability",
    "affective-ability",
    "affective-reactivity",
  ] as const;

  // The article prints women and men apart. Pooling those has to give the averages we use.
  it.each(scales)("%s matches the published averages for women and men", (scale) => {
    const pooled = poolSamples(ecqStudy.groups.map((group) => ({ n: group.n, ...group[scale] })));
    const norm = ecq.norms.find((n) => n.subscaleId === scale);
    expect(norm?.n).toBe(pooled.n);
    expect(Math.abs((norm?.mean ?? 0) - pooled.mean)).toBeLessThan(0.011);
    expect(Math.abs((norm?.sd ?? 0) - pooled.sd)).toBeLessThan(0.011);
    expect(norm?.reliability.value).toBe(ecqStudy.alphaFromData[scale]);
  });
});

describe("reading a score", () => {
  it("converts between sums and averages", () => {
    const sum = { metric: "sum" as const, mean: 27, sd: 9 };
    expect(normInScoringUnit(sum, "mean", 9)).toEqual({ mean: 3, sd: 1 });
    expect(normInScoringUnit(sum, "sum", 9)).toEqual({ mean: 27, sd: 9 });
    const mean = { metric: "mean" as const, mean: 3, sd: 1 };
    expect(normInScoringUnit(mean, "sum", 9)).toEqual({ mean: 27, sd: 9 });
  });

  it("gives no percentile when there is no published norm", () => {
    const d70 = summarise(loadInstrument("d70"));
    expect(readPrimary(d70, "dark-core", 2.4)).toBeNull();
    expect(readAll(d70, "dark-core", 2.4)).toEqual([]);
  });

  it("puts the primary comparison group first", () => {
    const d16 = summarise(loadInstrument("d16"));
    const readings = readAll(d16, "dark-core", 2.4);
    expect(readings.map((r) => r.norm.id)).toEqual(["d16-us", "d16-world"]);
  });
});
