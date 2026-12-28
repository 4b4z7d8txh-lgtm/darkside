import {
  constructs as constructsEnGb,
  familyFindings as familyFindingsEnGb,
  type ConstructText,
  type Finding,
} from "./en-GB/constructs";

/**
 * Long-form text by language. English is the only one so far. To add another, translate the
 * files in `content/en-GB` and pick them here by locale.
 */
export function getConstruct(id: string): ConstructText {
  const text = (constructsEnGb as Record<string, ConstructText>)[id];
  if (!text) throw new Error(`There is no plain-language text for the scale "${id}".`);
  return text;
}

/** What research says about a whole group of scales. */
export function getFamilyFindings(family: string): Finding[] {
  return familyFindingsEnGb[family] ?? [];
}
