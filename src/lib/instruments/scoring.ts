import { assertLiveReady, canRun, InstrumentBlockedError } from "./gate";
import type { Answer, Answers, InstrumentFile, Subscale } from "./schema";

export interface ScaleScore {
  subscaleId: string;
  /** Score in the questionnaire's own unit, or null when it can't be scored. */
  raw: number | null;
  answered: number;
  total: number;
}

/** Turn an answer to a reverse-keyed item around: on a 1–5 scale, 2 becomes 4. */
export function reverseAnswer(answer: number, min: number, max: number): number {
  return max + min - answer;
}

function isValidAnswer(answer: Answer | undefined, min: number, max: number): answer is number {
  return (
    typeof answer === "number" && Number.isInteger(answer) && answer >= min && answer <= max
  );
}

function scoreSubscale(
  instrument: InstrumentFile,
  subscale: Subscale,
  answers: Answers,
): ScaleScore {
  const { min, max } = instrument.responseScale;
  const itemsById = new Map(instrument.items.map((item) => [item.id, item]));
  const values: number[] = [];

  for (const itemId of subscale.itemIds) {
    const answer = answers[itemId];
    if (answer === null || answer === undefined) continue;
    if (!isValidAnswer(answer, min, max)) {
      throw new RangeError(`Answer to ${itemId} must be a whole number from ${min} to ${max}.`);
    }
    values.push(itemsById.get(itemId)?.reverse ? reverseAnswer(answer, min, max) : answer);
  }

  const total = subscale.itemIds.length;
  const sum = values.reduce((a, b) => a + b, 0);
  const complete = values.length === total;
  return {
    subscaleId: subscale.id,
    raw: complete ? (instrument.scoring.method === "mean" ? sum / total : sum) : null,
    answered: values.length,
    total,
  };
}

/**
 * Score a questionnaire. Pure and config-driven: everything it needs is in the data file.
 * Refuses to score a questionnaire that isn't allowed to run in the given mode.
 */
export function scoreInstrument(
  instrument: InstrumentFile,
  answers: Answers,
  mode: "live" | "demo",
): ScaleScore[] {
  if (mode === "live") assertLiveReady(instrument);
  else if (!canRun(instrument, "demo")) {
    throw new InstrumentBlockedError(instrument.id, ["demo-only"]);
  }
  return instrument.subscales.map((subscale) => scoreSubscale(instrument, subscale, answers));
}

/** Lowest and highest score a subscale can take, in the questionnaire's own unit. */
export function scoreRange(
  instrument: Pick<InstrumentFile, "responseScale" | "scoring">,
  itemCount: number,
): { min: number; max: number } {
  const factor = instrument.scoring.method === "sum" ? itemCount : 1;
  return {
    min: instrument.responseScale.min * factor,
    max: instrument.responseScale.max * factor,
  };
}
