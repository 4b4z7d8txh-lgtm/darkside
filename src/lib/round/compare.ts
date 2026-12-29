import type { InstrumentSummary } from "@/lib/instruments/registry";
import { scoreRange } from "@/lib/instruments/scoring";
import { readResult, type ScaleResult } from "@/lib/results/reading";
import type { Result } from "@/lib/store/schema";
import type { Averages } from "./rules";

/**
 * Where the others' average lies next to the likely range of someone's own score. There is no
 * published error margin for the observer form, so only the own score has a range.
 */
export type Gap = "higher" | "lower" | "close";

export interface Comparison {
  construct: string;
  min: number;
  max: number;
  own: ScaleResult | null;
  others: number | null;
  gap: Gap | null;
}

/**
 * The own answers a round is compared with: the last ones from before it was closed, because
 * later answers may already have been shaped by what others said.
 */
export function ownResult(
  results: Result[],
  instrumentId: string,
  closedAt: string,
): Result | null {
  const mine = results
    .filter((result) => result.instrumentId === instrumentId)
    .sort((a, b) => a.completedAt.localeCompare(b.completedAt));
  return mine.findLast((result) => result.completedAt <= closedAt) ?? mine[0] ?? null;
}

export function gapFor(own: ScaleResult | null, others: number | null): Gap | null {
  if (!own?.reading || others === null) return null;
  if (others > own.reading.high) return "higher";
  if (others < own.reading.low) return "lower";
  return "close";
}

export function compareRound(
  instrument: InstrumentSummary,
  averages: Averages,
  result: Result | null,
): Comparison[] {
  const scales = result ? readResult(result, instrument) : [];
  return instrument.subscales.map(({ id, construct, itemCount }) => {
    const scale = scales.find((entry) => entry.subscaleId === id);
    const own = scale && scale.raw !== null ? scale : null;
    const others = averages[id] ?? null;
    return {
      construct,
      ...scoreRange(instrument, itemCount),
      own,
      others,
      gap: gapFor(own, others),
    };
  });
}
