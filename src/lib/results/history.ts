import { readChange, type ChangeReading } from "@/lib/instruments/change";
import { normInScoringUnit } from "@/lib/instruments/interpret";
import type { InstrumentSummary } from "@/lib/instruments/registry";
import { scoreDigits, scoreRange, scoreTicks } from "@/lib/instruments/scoring";
import type { Result } from "@/lib/store/schema";
import { readResult } from "./reading";

export interface HistoryPoint {
  resultId: string;
  completedAt: string;
  raw: number;
  low: number | null;
  high: number | null;
}

export interface HistorySeries {
  subscaleId: string;
  construct: string;
  min: number;
  max: number;
  ticks: number[];
  digits: 0 | 1;
  /** The middle two thirds of the comparison group, in the questionnaire's own unit. */
  typical: { low: number; high: number } | null;
  /** Oldest first. */
  points: HistoryPoint[];
  /** Null when there is nothing to compare, or no published spread to judge a change by. */
  sinceLast: ChangeReading | null;
  sinceFirst: ChangeReading | null;
}

export interface HistoryGroup {
  instrumentId: string;
  /** Missing when the questionnaire has been removed since. */
  instrument: InstrumentSummary | undefined;
  /** Newest first. */
  results: Result[];
  /** Filled in once there are two or more results from the current version. */
  series: HistorySeries[];
}

/** Results by questionnaire, the most recently used first. */
export function groupResults(results: Result[], instruments: InstrumentSummary[]): HistoryGroup[] {
  const newestFirst = [...results].sort((a, b) => b.completedAt.localeCompare(a.completedAt));
  const groups = new Map<string, HistoryGroup>();
  for (const result of newestFirst) {
    const group = groups.get(result.instrumentId) ?? {
      instrumentId: result.instrumentId,
      instrument: instruments.find((entry) => entry.id === result.instrumentId),
      results: [],
      series: [],
    };
    group.results.push(result);
    groups.set(result.instrumentId, group);
  }
  for (const group of groups.values()) {
    if (group.instrument) group.series = buildSeries(group.results, group.instrument);
  }
  return [...groups.values()];
}

/** Scores over time. Only results from the same version of a questionnaire are comparable. */
export function buildSeries(results: Result[], instrument: InstrumentSummary): HistorySeries[] {
  const comparable = results
    .filter((result) => result.instrumentVersion === instrument.version)
    .sort((a, b) => a.completedAt.localeCompare(b.completedAt));
  if (comparable.length < 2) return [];

  return instrument.subscales.flatMap((subscale) => {
    const points: HistoryPoint[] = [];
    for (const result of comparable) {
      const scale = readResult(result, instrument).find((s) => s.subscaleId === subscale.id);
      if (!scale || scale.raw === null) continue;
      points.push({
        resultId: result.id,
        completedAt: result.completedAt,
        raw: scale.raw,
        low: scale.reading?.low ?? null,
        high: scale.reading?.high ?? null,
      });
    }
    const first = points[0];
    const previous = points.at(-2);
    const latest = points.at(-1);
    if (!first || !previous || !latest) return [];

    const norm = instrument.norms.find((n) => n.subscaleId === subscale.id && n.primary);
    const unit = norm && normInScoringUnit(norm, instrument.scoring.method, subscale.itemCount);
    const change = (from: HistoryPoint) =>
      norm && unit ? readChange(from.raw, latest.raw, unit.sd, norm.reliability.value) : null;
    return [
      {
        subscaleId: subscale.id,
        construct: subscale.construct,
        ...scoreRange(instrument, subscale.itemCount),
        ticks: scoreTicks(instrument, subscale.itemCount),
        digits: scoreDigits(instrument),
        typical: unit ? { low: unit.mean - unit.sd, high: unit.mean + unit.sd } : null,
        points,
        sinceLast: change(previous),
        sinceFirst: points.length > 2 ? change(first) : null,
      },
    ];
  });
}
