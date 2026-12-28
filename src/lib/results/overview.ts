import { inHundred, type ScaleResult } from "./reading";

export interface OverviewRow {
  subscaleId: string;
  construct: string;
  value: number;
  /** Likely range. Null when nothing published lets us work one out. */
  low: number | null;
  high: number | null;
}

export interface Overview {
  /**
   * `percentile`: how many in 100 people score lower, so different scales can share one axis.
   * `raw`: the questionnaire's own scale, used when a comparison isn't possible for every scale.
   */
  unit: "percentile" | "raw";
  min: number;
  max: number;
  /** Axis marks. */
  ticks: number[];
  /** Decimals to show in a value. */
  digits: 0 | 1;
  rows: OverviewRow[];
}

/** Several scales on one axis. Null when there are fewer than two scores to put side by side. */
export function buildOverview(scales: ScaleResult[]): Overview | null {
  const scored = scales.flatMap((scale) =>
    scale.raw === null ? [] : [{ ...scale, raw: scale.raw }],
  );
  const [first] = scored;
  if (!first || scored.length < 2) return null;

  if (scored.every((scale) => scale.reading)) {
    return {
      unit: "percentile",
      min: 0,
      max: 100,
      ticks: [0, 25, 50, 75, 100],
      digits: 0,
      rows: scored.map(({ subscaleId, construct, reading }) => ({
        subscaleId,
        construct,
        value: inHundred(reading!.percentile),
        low: inHundred(reading!.percentileLow),
        high: inHundred(reading!.percentileHigh),
      })),
    };
  }
  if (scored.some((scale) => scale.min !== first.min || scale.max !== first.max)) return null;
  return {
    unit: "raw",
    min: first.min,
    max: first.max,
    ticks: first.ticks,
    digits: first.digits,
    rows: scored.map(({ subscaleId, construct, raw }) => ({
      subscaleId,
      construct,
      value: raw,
      low: null,
      high: null,
    })),
  };
}
