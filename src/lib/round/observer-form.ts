import type { InstrumentFile } from "@/lib/instruments/schema";

/**
 * A questionnaire as someone else answers it about its owner. Scales and reverse-keyed
 * statements stay the same, so the scores can be compared. Checks for careless answers and
 * support notes belong to the self-report and are left out.
 */
export function observerForm(instrument: InstrumentFile): InstrumentFile | null {
  const { observer } = instrument;
  if (!observer) return null;
  return {
    ...instrument,
    name: observer.name,
    instructions: observer.instructions,
    items: instrument.items.map((item) => ({ ...item, text: item.observerText ?? "" })),
    attentionChecks: [],
    supportTriggers: [],
  };
}

/** Which version of the statements a round uses. Old answers never mix with new wording. */
export const formId = (instrument: Pick<InstrumentFile, "id" | "version">): string =>
  `${instrument.id}@${instrument.version}`;
