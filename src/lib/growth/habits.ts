import type { HabitAnswer } from "@/lib/store/schema";

/**
 * Answers in the weekly check-in, in the order they're shown. "No occasion" isn't zero: someone
 * who never got angry had nothing to calm down from.
 */
export const HABIT_ANSWERS = [
  { id: "none", value: 0 },
  { id: "some", value: 1 },
  { id: "often", value: 2 },
  { id: "noOccasion", value: null },
] as const satisfies { id: string; value: HabitAnswer }[];

export type HabitAnswerId = (typeof HABIT_ANSWERS)[number]["id"];

export const habitAnswerOf = (value: HabitAnswer): HabitAnswerId =>
  HABIT_ANSWERS.find((answer) => answer.value === value)?.id ?? "noOccasion";
