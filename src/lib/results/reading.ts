import { readPrimary, type Level, type ScoreReading } from "@/lib/instruments/interpret";
import type { InstrumentSummary } from "@/lib/instruments/registry";
import { scoreDigits, scoreRange, scoreTicks } from "@/lib/instruments/scoring";
import type { Result } from "@/lib/store/schema";

/** How sure we can be about the level, taking the error band into account. */
export type LevelSummary = Level | "lower-typical" | "typical-higher" | "unclear";

export function summariseLevel(reading: Pick<ScoreReading, "possibleLevels">): LevelSummary {
  const [first, second] = reading.possibleLevels;
  if (reading.possibleLevels.length > 2) return "unclear";
  if (first && second) return first === "lower" ? "lower-typical" : "typical-higher";
  return first ?? "unclear";
}

export interface ScaleResult {
  subscaleId: string;
  construct: string;
  itemCount: number;
  answered: number;
  total: number;
  raw: number | null;
  min: number;
  max: number;
  /** Marks for a chart axis that shows the raw score. */
  ticks: number[];
  /** Decimals to show in a raw score. */
  digits: 0 | 1;
  reading: ScoreReading | null;
}

/** Join saved scores with the questionnaire they came from. */
export function readResult(
  result: Pick<Result, "scores">,
  instrument: InstrumentSummary,
): ScaleResult[] {
  return instrument.subscales.flatMap((subscale) => {
    const score = result.scores.find((entry) => entry.subscaleId === subscale.id);
    if (!score) return [];
    const range = scoreRange(instrument, subscale.itemCount);
    return [
      {
        subscaleId: subscale.id,
        construct: subscale.construct,
        itemCount: subscale.itemCount,
        answered: score.answered,
        total: score.total,
        raw: score.raw,
        min: range.min,
        max: range.max,
        ticks: scoreTicks(instrument, subscale.itemCount),
        digits: scoreDigits(instrument),
        reading: score.raw === null ? null : readPrimary(instrument, subscale.id, score.raw),
      },
    ];
  });
}

/** "62 in 100", kept inside 1 to 99 because nobody can be above or below everyone. */
export function inHundred(percentile: number): number {
  return Math.min(99, Math.max(1, Math.round(percentile)));
}
