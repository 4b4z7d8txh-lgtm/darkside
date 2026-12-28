import type { Level, ScoreReading } from "@/lib/instruments/interpret";
import type { InstrumentSummary } from "@/lib/instruments/registry";
import { readResult, type ScaleResult } from "@/lib/results/reading";
import type { Result } from "@/lib/store/schema";

/**
 * The impact page puts validated scales next to four patterns of behaviour. The grouping is
 * ours, for reflection. It's never added up, ranked or turned into a score, because no study
 * has tested it.
 */
export const PATTERNS = ["manipulation", "entitlement", "callousness", "spite"] as const;
export type Pattern = (typeof PATTERNS)[number];

/** The end of a scale that goes with a pattern. */
export type ScaleEnd = Exclude<Level, "typical">;

export interface PatternScale {
  construct: string;
  end: ScaleEnd;
}

/** Runs through all four patterns, so it's shown once, above them. */
export const CORE: PatternScale = { construct: "dark-core", end: "higher" };

export const PATTERN_SCALES: Record<Pattern, PatternScale[]> = {
  manipulation: [
    { construct: "pressure-tactics", end: "higher" },
    { construct: "insincere-tactics", end: "higher" },
    { construct: "morality", end: "lower" },
    { construct: "machiavellianism", end: "higher" },
  ],
  entitlement: [
    { construct: "narcissism", end: "higher" },
    { construct: "modesty", end: "lower" },
  ],
  callousness: [
    { construct: "wanting-to-help", end: "lower" },
    { construct: "taking-their-view", end: "lower" },
    { construct: "sympathy", end: "lower" },
    { construct: "altruism", end: "lower" },
    { construct: "psychopathy", end: "higher" },
  ],
  spite: [
    { construct: "cooperation", end: "lower" },
    { construct: "sadism", end: "higher" },
  ],
};

/** Scales where a higher score usually does other people good. */
export const HELPFUL_SCALES = [
  "comforting",
  "cheering-up",
  "wanting-to-help",
  "taking-their-view",
  "reading-people",
  "responding-to-feelings",
  "feeling-with-others",
  "sympathy",
  "altruism",
  "cooperation",
  "morality",
] as const;

export interface LatestScore {
  result: Result;
  instrument: InstrumentSummary;
  scale: ScaleResult & { raw: number };
}

/**
 * The newest score for each scale. Two questionnaires can measure the same trait. A score
 * that can be compared with other people wins over a newer one that can't.
 */
export function latestScores(
  results: Result[],
  instruments: InstrumentSummary[],
): Map<string, LatestScore> {
  const latest = new Map<string, LatestScore>();
  const oldestFirst = [...results].sort((a, b) => a.completedAt.localeCompare(b.completedAt));
  for (const result of oldestFirst) {
    const instrument = instruments.find((entry) => entry.id === result.instrumentId);
    if (!instrument || instrument.version !== result.instrumentVersion) continue;
    for (const scale of readResult(result, instrument)) {
      if (scale.raw === null) continue;
      const known = latest.get(scale.construct);
      if (known?.scale.reading && !scale.reading) continue;
      latest.set(scale.construct, { result, instrument, scale: { ...scale, raw: scale.raw } });
    }
  }
  return latest;
}

/** How a score relates to a pattern, allowing for its likely range. */
export type Direction = "toward" | "maybe-toward" | "typical" | "away" | "unsure";

export function directionOf(
  reading: Pick<ScoreReading, "possibleLevels"> | null,
  end: ScaleEnd,
): Direction {
  if (!reading || reading.possibleLevels.length > 2) return "unsure";
  const reachesEnd = reading.possibleLevels.includes(end);
  const reachesTypical = reading.possibleLevels.includes("typical");
  if (reachesEnd) return reachesTypical ? "maybe-toward" : "toward";
  return reachesTypical && reading.possibleLevels.length === 1 ? "typical" : "away";
}

/** Helpful scales where the whole likely range is typical or higher. */
export function strengths(latest: Map<string, LatestScore>): LatestScore[] {
  return HELPFUL_SCALES.flatMap((construct) => {
    const score = latest.get(construct);
    const levels = score?.scale.reading?.possibleLevels;
    return score && levels && !levels.includes("lower") ? [score] : [];
  });
}

const MAPPED = new Set([
  CORE.construct,
  ...Object.values(PATTERN_SCALES).flatMap((scales) => scales.map((scale) => scale.construct)),
]);

/** True when a questionnaire has at least one scale that appears on the impact page. */
export function feedsImpact(instrument: Pick<InstrumentSummary, "subscales">): boolean {
  return instrument.subscales.some((subscale) => MAPPED.has(subscale.construct));
}

/**
 * The fewest questionnaires that would fill the gaps on the page, or for one pattern.
 * `instruments` should only hold questionnaires the person can take right now.
 */
export function suggestNext(
  latest: Map<string, LatestScore>,
  instruments: InstrumentSummary[],
  constructs: Iterable<string> = MAPPED,
): InstrumentSummary[] {
  const missing = new Set([...constructs].filter((construct) => !latest.has(construct)));
  const covers = (instrument: InstrumentSummary) =>
    instrument.subscales.filter((subscale) => missing.has(subscale.construct)).length;
  const chosen: InstrumentSummary[] = [];
  for (;;) {
    // The one that fills most gaps goes first. Ties keep the usual order of the list.
    const [best] = instruments
      .filter((instrument) => covers(instrument) > 0)
      .sort((a, b) => covers(b) - covers(a));
    if (!best) return chosen;
    chosen.push(best);
    for (const { construct } of best.subscales) missing.delete(construct);
  }
}
