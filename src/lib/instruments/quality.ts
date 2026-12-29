import type { Answers, InstrumentFile } from "./schema";

export const QUALITY_FLAGS = ["fast", "no-variance", "attention", "skipped"] as const;
export type QualityFlag = (typeof QUALITY_FLAGS)[number];

export interface QualityReport {
  flags: QualityFlag[];
  secondsPerItem: number | null;
  attentionMissed: number;
  attentionTotal: number;
  skipped: number;
}

/** Whether every answer is the same, although some statements mean the opposite of others. */
export function hasNoVariance(instrument: InstrumentFile, answers: Answers): boolean {
  if (!instrument.quality.flagNoVariance) return false;
  const given = instrument.items.flatMap((item) => answers[item.id] ?? []);
  return given.length > 1 && given.every((answer) => answer === given[0]);
}

/**
 * Advice on how much weight to give a result. Never changes a score.
 *
 * `fast` and `no-variance` follow the exclusion rules published by the authors of the
 * D scales: under 3 seconds per item on average, or no variance before reverse-keying.
 */
export function checkQuality(
  instrument: InstrumentFile,
  answers: Answers,
  activeMs: number,
): QualityReport {
  const itemAnswers = instrument.items.map((item) => answers[item.id]);
  const given = itemAnswers.filter((answer): answer is number => typeof answer === "number");
  const skipped = itemAnswers.length - given.length;

  const checksShown = instrument.attentionChecks.length;
  const attentionMissed = instrument.attentionChecks.filter(
    (check) => answers[check.id] !== check.expected,
  ).length;

  // Everything on screen takes time to read, so checks count toward the average too.
  const shown = given.length + checksShown;
  const secondsPerItem = shown > 0 && activeMs > 0 ? activeMs / 1000 / shown : null;

  const flags: QualityFlag[] = [];
  if (secondsPerItem !== null && secondsPerItem < instrument.quality.minSecondsPerItem) {
    flags.push("fast");
  }
  if (hasNoVariance(instrument, answers)) flags.push("no-variance");
  if (attentionMissed > 0) flags.push("attention");
  if (skipped > 0) flags.push("skipped");

  return { flags, secondsPerItem, attentionMissed, attentionTotal: checksShown, skipped };
}
