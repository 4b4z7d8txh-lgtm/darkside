import type { Pattern } from "@/lib/impact/patterns";

/**
 * The shape of the growth program. The words live in `content/en-GB/growth.ts`.
 *
 * `write` is done at a desk, `try` happens with other people, `body` is about calming down.
 * Exercise ids are saved in people's browsers, so never reuse or rename one.
 */
export type ExerciseKind = "write" | "try" | "body";

const PROGRAM = [
  {
    id: "perspective",
    exercises: [
      { id: "ask-them", kind: "try", minutes: 15 },
      { id: "their-chair", kind: "write", minutes: 10 },
      { id: "notice-one", kind: "try", minutes: 5, days: 3 },
    ],
  },
  {
    id: "emotions",
    exercises: [
      { id: "cool-down", kind: "body", minutes: 5 },
      { id: "second-look", kind: "write", minutes: 10 },
      { id: "opposite", kind: "try", minutes: 10 },
    ],
  },
  {
    id: "repair",
    exercises: [
      { id: "full-apology", kind: "write", minutes: 15 },
      { id: "make-amends", kind: "try", minutes: 15 },
      { id: "easy-no", kind: "try", minutes: 10 },
    ],
  },
  {
    id: "communication",
    exercises: [
      { id: "listen", kind: "try", minutes: 10 },
      { id: "say-it-plainly", kind: "write", minutes: 10 },
      { id: "ask-or-decline", kind: "try", minutes: 10 },
    ],
  },
  {
    id: "values",
    exercises: [
      { id: "what-matters", kind: "write", minutes: 15 },
      { id: "if-then", kind: "write", minutes: 5 },
      { id: "small-step", kind: "try", minutes: 10 },
    ],
  },
  {
    id: "self-compassion",
    exercises: [
      { id: "friend-letter", kind: "write", minutes: 10 },
      { id: "deed-not-self", kind: "write", minutes: 10 },
      { id: "kind-minute", kind: "body", minutes: 3 },
    ],
  },
] as const satisfies {
  id: string;
  /** `days` is for exercises that repeat: the minutes then count per day. */
  exercises: { id: string; kind: ExerciseKind; minutes: number; days?: number }[];
}[];

export type ModuleId = (typeof PROGRAM)[number]["id"];
export type ExerciseId = (typeof PROGRAM)[number]["exercises"][number]["id"];
export interface Exercise {
  id: ExerciseId;
  kind: ExerciseKind;
  minutes: number;
  days?: number;
}

export interface GrowthModule {
  id: ModuleId;
  exercises: readonly Exercise[];
}

export const MODULES: readonly GrowthModule[] = PROGRAM;
export const MODULE_IDS: readonly ModuleId[] = MODULES.map((module) => module.id);
export const EXERCISES: readonly Exercise[] = MODULES.flatMap((module) => module.exercises);

export function findModule(id: string): GrowthModule | undefined {
  return MODULES.find((module) => module.id === id);
}

export function findExercise(
  id: string,
): { module: GrowthModule; exercise: Exercise } | undefined {
  for (const growthModule of MODULES) {
    for (const exercise of growthModule.exercises) {
      if (exercise.id === id) return { module: growthModule, exercise };
    }
  }
  return undefined;
}

export const exercisePath = (id: ExerciseId): string =>
  `/growth/${findExercise(id)?.module.id}/${id}`;

/**
 * The exercise we'd point to first for each pattern on the impact page. The match is our own
 * judgement. Nobody has tested it.
 */
export const PATTERN_EXERCISE: Record<Pattern, ExerciseId> = {
  manipulation: "ask-or-decline",
  entitlement: "easy-no",
  callousness: "notice-one",
  spite: "cool-down",
};
