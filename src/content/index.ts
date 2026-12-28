import { constructs as constructsEnGb, type ConstructText } from "./en-GB/constructs";

/**
 * Long-form text by language. English is the only one so far. To add another, translate the
 * files in `content/en-GB` and pick them here by locale.
 */
export function getConstruct(id: string): ConstructText {
  const text = (constructsEnGb as Record<string, ConstructText>)[id];
  if (!text) throw new Error(`There is no plain-language text for the scale "${id}".`);
  return text;
}
