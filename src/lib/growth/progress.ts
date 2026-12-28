import {
  directionOf,
  PATTERN_SCALES,
  PATTERNS,
  type LatestScore,
  type Pattern,
} from "@/lib/impact/patterns";
import type { CheckIn, Experiment, GrowthState } from "@/lib/store/schema";
import { MODULES, PATTERN_EXERCISE, type ExerciseId, type ModuleId } from "./modules";

export const DAYS_BETWEEN_CHECK_INS = 7;
const DAY = 24 * 60 * 60 * 1000;

/** Newest first, by the timestamp the callback picks. */
export function newestFirst<T>(items: readonly T[], when: (item: T) => string): T[] {
  return [...items].sort((a, b) => when(b).localeCompare(when(a)));
}

/** Exercises tried at least once. Doing one again doesn't count twice, and nothing expires. */
export function triedExercises(done: GrowthState["done"]): Set<string> {
  return new Set(done.map((item) => item.exercise));
}

export interface ModuleProgress {
  module: ModuleId;
  tried: number;
  total: number;
}

export function moduleProgress(done: GrowthState["done"]): ModuleProgress[] {
  const tried = triedExercises(done);
  return MODULES.map((module) => ({
    module: module.id,
    tried: module.exercises.filter((exercise) => tried.has(exercise.id)).length,
    total: module.exercises.length,
  }));
}

export interface CheckInStatus {
  last: CheckIn | null;
  /** Days on the calendar since the last one, so last night counts as yesterday. */
  daysAgo: number | null;
  /** A week has gone by, or there hasn't been one yet. Being late has no consequence. */
  ready: boolean;
}

/** Midnight at the start of that day, in the person's own time zone. */
const midnight = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

export function checkInStatus(checkIns: readonly CheckIn[], now: Date): CheckInStatus {
  const last = newestFirst(checkIns, (checkIn) => checkIn.at)[0] ?? null;
  if (!last) return { last: null, daysAgo: null, ready: true };
  // Rounded, because days are an hour shorter or longer when the clocks change.
  const days = Math.round((midnight(now) - midnight(new Date(last.at))) / DAY);
  const daysAgo = Math.max(0, days);
  return { last, daysAgo, ready: daysAgo >= DAYS_BETWEEN_CHECK_INS };
}

export const openExperiments = (experiments: readonly Experiment[]): Experiment[] =>
  newestFirst(
    experiments.filter((experiment) => experiment.outcome === null),
    (experiment) => experiment.createdAt,
  );

export interface Suggestion {
  pattern: Pattern;
  exercise: ExerciseId;
}

/**
 * One exercise for each pattern that at least one of the person's scores may go with. A pattern
 * with no scores, or only typical ones, suggests nothing.
 */
export function suggestFromScores(latest: Map<string, LatestScore>): Suggestion[] {
  return PATTERNS.filter((pattern) =>
    PATTERN_SCALES[pattern].some(({ construct, end }) => {
      const reading = latest.get(construct)?.scale.reading;
      if (!reading) return false;
      const direction = directionOf(reading, end);
      return direction === "toward" || direction === "maybe-toward";
    }),
  ).map((pattern) => ({ pattern, exercise: PATTERN_EXERCISE[pattern] }));
}
