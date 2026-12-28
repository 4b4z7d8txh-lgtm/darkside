import { getInstrument } from "@/lib/instruments/registry";
import type { Answers, InstrumentFile } from "@/lib/instruments/schema";

export function loadInstrument(id: string): InstrumentFile {
  const instrument = getInstrument(id);
  if (!instrument) throw new Error(`No questionnaire called ${id}`);
  return instrument;
}

/** Give every scored item the same answer. */
export function answerAll(instrument: InstrumentFile, value: number): Answers {
  return Object.fromEntries(instrument.items.map((item) => [item.id, value]));
}

/** Answer a list of items in order. */
export function answerInOrder(itemIds: string[], values: (number | null)[]): Answers {
  if (itemIds.length !== values.length) {
    throw new Error(`Expected ${itemIds.length} answers, got ${values.length}`);
  }
  return Object.fromEntries(itemIds.map((id, i) => [id, values[i] ?? null]));
}

export function itemIdsOf(instrument: InstrumentFile, subscaleId: string): string[] {
  const subscale = instrument.subscales.find((s) => s.id === subscaleId);
  if (!subscale) throw new Error(`No subscale called ${subscaleId}`);
  return subscale.itemIds;
}

export function rawScore(
  scores: { subscaleId: string; raw: number | null }[],
  subscaleId: string,
): number | null {
  const score = scores.find((s) => s.subscaleId === subscaleId);
  if (!score) throw new Error(`No score for ${subscaleId}`);
  return score.raw;
}
