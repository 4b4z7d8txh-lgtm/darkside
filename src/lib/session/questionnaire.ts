import { checkQuality } from "@/lib/instruments/quality";
import type { Answer, InstrumentFile, Mode, SupportTopic } from "@/lib/instruments/schema";
import { scoreInstrument } from "@/lib/instruments/scoring";
import type { Draft, Result, StoreState } from "@/lib/store/schema";

export function newDraft(instrument: InstrumentFile, seed: number, now: Date): Draft {
  return {
    instrumentId: instrument.id,
    instrumentVersion: instrument.version,
    seed,
    startedAt: now.toISOString(),
    activeMs: 0,
    page: 0,
    answers: {},
  };
}

/** A draft is only usable with the exact version of the questionnaire it was started with. */
export function usableDraft(state: StoreState, instrument: InstrumentFile): Draft | null {
  const draft = state.drafts[instrument.id];
  return draft && draft.instrumentVersion === instrument.version ? draft : null;
}

export function putDraft(state: StoreState, draft: Draft): StoreState {
  return { ...state, drafts: { ...state.drafts, [draft.instrumentId]: draft } };
}

export function dropDraft(state: StoreState, instrumentId: string): StoreState {
  const { [instrumentId]: _dropped, ...drafts } = state.drafts;
  return { ...state, drafts };
}

export function answerPrompt(draft: Draft, promptId: string, answer: Answer): Draft {
  return { ...draft, answers: { ...draft.answers, [promptId]: answer } };
}

export function supportTopicsFor(
  instrument: InstrumentFile,
  answers: Draft["answers"],
): SupportTopic[] {
  const topics = instrument.supportTriggers
    .filter((trigger) => (answers[trigger.itemId] ?? -Infinity) >= trigger.atLeast)
    .map((trigger) => trigger.topic);
  return [...new Set(topics)];
}

/** Score a draft. The answers themselves are not part of the result. */
export function finishDraft(
  instrument: InstrumentFile,
  draft: Draft,
  mode: Mode,
  id: string,
  now: Date,
): Result {
  return {
    id,
    instrumentId: instrument.id,
    instrumentVersion: instrument.version,
    completedAt: now.toISOString(),
    scores: scoreInstrument(instrument, draft.answers, mode),
    quality: checkQuality(instrument, draft.answers, draft.activeMs),
    supportTopics: supportTopicsFor(instrument, draft.answers),
  };
}

export function saveResult(state: StoreState, result: Result): StoreState {
  return dropDraft({ ...state, results: [...state.results, result] }, result.instrumentId);
}
