import { describe, expect, it } from "vitest";
import { readChange } from "@/lib/instruments/change";
import { buildPrompts, paginate, seededRandom } from "@/lib/instruments/order";
import { checkQuality } from "@/lib/instruments/quality";
import { answerAll, loadInstrument } from "../support/instruments";

const sd3 = loadInstrument("sd3");
const check = sd3.attentionChecks[0]!;
const varied = Object.fromEntries(sd3.items.map((item, i) => [item.id, (i % 5) + 1]));
const careful = { ...varied, [check.id]: check.expected };
// 27 items and one attention check. At 3 seconds each that is 84 seconds.
const prompts = 28;

describe("quality flags", () => {
  it("raises nothing for a careful, complete set of answers", () => {
    expect(checkQuality(sd3, careful, prompts * 6000).flags).toEqual([]);
  });

  it("flags an average under three seconds per item, but not exactly three", () => {
    expect(checkQuality(sd3, careful, prompts * 3000).flags).toEqual([]);
    const fast = checkQuality(sd3, careful, prompts * 2900);
    expect(fast.flags).toEqual(["fast"]);
    expect(fast.secondsPerItem).toBeCloseTo(2.9, 10);
  });

  it("flags one answer used throughout", () => {
    const flat = { ...answerAll(sd3, 4), [check.id]: check.expected };
    expect(checkQuality(sd3, flat, 300_000).flags).toEqual(["no-variance"]);
    expect(checkQuality(sd3, { ...flat, "sd3-01": 3 }, 300_000).flags).toEqual([]);
  });

  it("flags a missed or skipped attention check", () => {
    const wrong = { ...careful, [check.id]: check.expected === 1 ? 2 : check.expected - 1 };
    expect(checkQuality(sd3, wrong, 300_000)).toMatchObject({ flags: ["attention"], attentionMissed: 1 });
    expect(checkQuality(sd3, varied, 300_000).flags).toEqual(["attention"]);
  });

  it("counts skipped questions", () => {
    const report = checkQuality(sd3, { ...careful, "sd3-26": null }, 300_000);
    expect(report.flags).toEqual(["skipped"]);
    expect(report.skipped).toBe(1);
  });

  it("does not guess at speed when no time was recorded", () => {
    expect(checkQuality(sd3, careful, 0)).toMatchObject({ flags: [], secondsPerItem: null });
  });
});

describe("question order", () => {
  it("keeps the published order when the source says so", () => {
    const ids = buildPrompts(sd3, 1).filter((p) => p.kind === "item").map((p) => p.id);
    expect(ids).toEqual(sd3.items.map((item) => item.id));
  });

  it("slots attention checks in after the item they name", () => {
    const list = buildPrompts(sd3, 1);
    expect(list).toHaveLength(prompts);
    expect(list.findIndex((p) => p.kind === "check")).toBe(check.afterItem);
  });

  it("shuffles the D scales the same way for the same seed", () => {
    const d16 = loadInstrument("d16");
    const order = (seed: number) => buildPrompts(d16, seed).map((p) => p.id);
    expect(order(7)).toEqual(order(7));
    expect(order(7)).not.toEqual(order(8));
    expect([...order(7)].sort()).toEqual([...order(8)].sort());
  });

  it("spreads random numbers between 0 and 1", () => {
    const random = seededRandom(42);
    const draws = Array.from({ length: 2000 }, random);
    expect(Math.min(...draws)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...draws)).toBeLessThan(1);
    const mean = draws.reduce((a, b) => a + b, 0) / draws.length;
    expect(mean).toBeGreaterThan(0.47);
    expect(mean).toBeLessThan(0.53);
  });

  it("splits questions into pages without losing any", () => {
    expect(paginate([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    expect(paginate([], 2)).toEqual([]);
  });
});

describe("change between two attempts", () => {
  // SD 0.68, reliability .71: SEM = 0.3662, and the threshold is 1.96 × √2 × 0.3662 = 1.0150.
  it("treats a small difference as measurement error", () => {
    const change = readChange(3, 2.4, 0.68, 0.71);
    expect(change.threshold).toBeCloseTo(1.015, 3);
    expect(change).toMatchObject({ direction: "down", beyondError: false });
  });

  it("recognises a difference larger than error", () => {
    expect(readChange(3.6, 2.4, 0.68, 0.71)).toMatchObject({ direction: "down", beyondError: true });
    expect(readChange(2.4, 3.6, 0.68, 0.71)).toMatchObject({ direction: "up", beyondError: true });
    expect(readChange(3, 3, 0.68, 0.71)).toMatchObject({ direction: "none", beyondError: false });
  });
});
