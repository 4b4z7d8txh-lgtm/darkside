import type { Pattern } from "@/lib/impact/patterns";
import {
  constructs as constructsEnGb,
  instrumentFindings as instrumentFindingsEnGb,
  type ConstructText,
  type Finding,
} from "./en-GB/constructs";
import {
  patterns as patternsEnGb,
  scaleNotes as scaleNotesEnGb,
  type PatternText,
} from "./en-GB/impact";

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

export function getPattern(pattern: Pattern): PatternText {
  return patternsEnGb[pattern];
}

/** A caution about how to read one scale on the impact page, if it needs one. */
export function getScaleNote(construct: string): string | undefined {
  return scaleNotesEnGb[construct];
}
