import { clamp, normalCdf, standardError, Z95 } from "./stats";
import { scoreRange } from "./scoring";
import type { InstrumentFile, Norm } from "./schema";

export const LEVELS = ["lower", "typical", "higher"] as const;
export type Level = (typeof LEVELS)[number];

/**
 * Levels describe position in the comparison group, one standard deviation either side of
 * its average. They are a reading aid, not a clinical cut-off.
 */
export const LEVEL_SD = 1;

export interface ScoreReading {
  norm: Norm;
  /** Norm converted to the questionnaire's scoring unit. */
  mean: number;
  sd: number;
  z: number;
  /** Share of the comparison group expected to score lower, 0–100. */
  percentile: number;
  /** 95% band around the score, from the scale's reliability. */
  low: number;
  high: number;
  percentileLow: number;
  percentileHigh: number;
  level: Level;
  /** Levels the band reaches into. One entry means the level is clear. */
  possibleLevels: Level[];
}

type NormContext = Pick<InstrumentFile, "responseScale" | "scoring" | "norms"> & {
  subscales: { id: string; itemCount: number }[];
};

/** Convert a published mean and SD to the unit the questionnaire is scored in. */
export function normInScoringUnit(
  norm: Pick<Norm, "metric" | "mean" | "sd">,
  method: InstrumentFile["scoring"]["method"],
  itemCount: number,
): { mean: number; sd: number } {
  if (norm.metric === method) return { mean: norm.mean, sd: norm.sd };
  const factor = method === "mean" ? 1 / itemCount : itemCount;
  return { mean: norm.mean * factor, sd: norm.sd * factor };
}

export function levelFor(z: number): Level {
  if (z < -LEVEL_SD) return "lower";
  if (z > LEVEL_SD) return "higher";
  return "typical";
}

export function readScore(
  instrument: NormContext,
  subscaleId: string,
  raw: number,
  norm: Norm,
): ScoreReading {
  const itemCount = instrument.subscales.find((s) => s.id === subscaleId)?.itemCount;
  if (!itemCount) throw new Error(`Unknown subscale: ${subscaleId}`);

  const { mean, sd } = normInScoringUnit(norm, instrument.scoring.method, itemCount);
  const range = scoreRange(instrument, itemCount);
  const margin = Z95 * standardError(sd, norm.reliability.value);
  const low = clamp(raw - margin, range.min, range.max);
  const high = clamp(raw + margin, range.min, range.max);
  const toZ = (score: number) => (score - mean) / sd;

  const from = LEVELS.indexOf(levelFor(toZ(low)));
  const to = LEVELS.indexOf(levelFor(toZ(high)));
  return {
    norm,
    mean,
    sd,
    z: toZ(raw),
    percentile: normalCdf(toZ(raw)) * 100,
    low,
    high,
    percentileLow: normalCdf(toZ(low)) * 100,
    percentileHigh: normalCdf(toZ(high)) * 100,
    level: levelFor(toZ(raw)),
    possibleLevels: LEVELS.slice(from, to + 1),
  };
}

/** Reading against the primary norm, or null when nothing published can be used. */
export function readPrimary(
  instrument: NormContext,
  subscaleId: string,
  raw: number,
): ScoreReading | null {
  const norm = instrument.norms.find((n) => n.subscaleId === subscaleId && n.primary);
  return norm ? readScore(instrument, subscaleId, raw, norm) : null;
}

export function readAll(
  instrument: NormContext,
  subscaleId: string,
  raw: number,
): ScoreReading[] {
  return instrument.norms
    .filter((norm) => norm.subscaleId === subscaleId)
    .sort((a, b) => Number(b.primary) - Number(a.primary))
    .map((norm) => readScore(instrument, subscaleId, raw, norm));
}
