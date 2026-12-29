import type { ExerciseId, ModuleId } from "@/lib/growth/modules";
import type { Pattern } from "@/lib/impact/patterns";
import {
  constructs as constructsEnGb,
  instrumentFindings as instrumentFindingsEnGb,
  type ConstructText,
  type Finding,
} from "./en-GB/constructs";
import {
  exercises as exercisesEnGb,
  modules as modulesEnGb,
  type ExerciseText,
  type ModuleText,
} from "./en-GB/growth";
import {
  patterns as patternsEnGb,
  scaleNotes as scaleNotesEnGb,
  type PatternText,
} from "./en-GB/impact";
import { roundFindings as roundFindingsEnGb } from "./en-GB/round";

/**
 * Long-form text by language. English is the only one so far. To add another, translate the
 * files in `content/en-GB` and pick them here by locale.
 */
export function getConstruct(id: string): ConstructText {
  const text = (constructsEnGb as Record<string, ConstructText>)[id];
  if (!text) throw new Error(`There is no plain-language text for the scale "${id}".`);
  return text;
}

/** What research says about a questionnaire as a whole. */
export function getInstrumentFindings(instrumentId: string): Finding[] {
  return instrumentFindingsEnGb[instrumentId] ?? [];
}

/** What research says about how others see someone. */
export function getRoundFindings(): Finding[] {
  return roundFindingsEnGb;
}

export function getPattern(pattern: Pattern): PatternText {
  return patternsEnGb[pattern];
}

/** A caution about how to read one scale on the impact page, if it needs one. */
export function getScaleNote(construct: string): string | undefined {
  return scaleNotesEnGb[construct];
}

export function getModule(id: ModuleId): ModuleText {
  return modulesEnGb[id];
}

export function getExercise(id: ExerciseId): ExerciseText {
  return exercisesEnGb[id];
}

/** Whether a journal question with this id exists. */
export function isPrompt(id: string): boolean {
  return Object.values(modulesEnGb).some(({ prompts }) =>
    prompts.some((prompt) => prompt.id === id),
  );
}
