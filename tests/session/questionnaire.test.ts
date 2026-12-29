import { describe, expect, it } from "vitest";
import { randomId } from "@/lib/random";
import {
  answerPrompt,
  finishDraft,
  newDraft,
  putDraft,
  saveResult,
  supportTopicsFor,
  usableDraft,
} from "@/lib/session/questionnaire";
import { emptyState, storeSchema } from "@/lib/store/schema";
import { answerAll, loadInstrument } from "../support/instruments";

const now = new Date("2026-05-04T10:00:00.000Z");
const sd3 = loadInstrument("sd3");

function finishedState() {
  const draft = { ...newDraft(sd3, 1, now), answers: answerAll(sd3, 3), activeMs: 200_000 };
  const result = finishDraft(sd3, draft, "live", randomId(), now);
  return { result, state: saveResult(putDraft(emptyState(), draft), result) };
}

describe("finishing a questionnaire", () => {
  it("saves the scores and throws the answers away", () => {
    const { result, state } = finishedState();
    expect(state.results).toEqual([result]);
    expect(state.drafts).toEqual({});
    const saved = JSON.stringify(state);
    for (const item of sd3.items) expect(saved).not.toContain(`"${item.id}"`);
    expect(saved).not.toContain("answers");
  });

  it("produces a document the store accepts", () => {
    expect(storeSchema.safeParse(finishedState().state).success).toBe(true);
  });

  it("keeps earlier results", () => {
    const { state } = finishedState();
    const again = finishDraft(
      sd3,
      { ...newDraft(sd3, 2, now), answers: answerAll(sd3, 4), activeMs: 200_000 },
      "live",
      randomId(),
      now,
    );
    expect(saveResult(state, again).results).toHaveLength(2);
  });
});

describe("drafts", () => {
  it("are only reused with the version they were started with", () => {
    const state = putDraft(emptyState(), newDraft(sd3, 1, now));
    expect(usableDraft(state, sd3)).not.toBeNull();
    expect(usableDraft(state, { ...sd3, version: "9.9.9" })).toBeNull();
  });

  it("change one answer at a time", () => {
    const draft = answerPrompt(newDraft(sd3, 1, now), "sd3-1", 4);
    expect(answerPrompt(draft, "sd3-2", null).answers).toEqual({ "sd3-1": 4, "sd3-2": null });
    expect(draft.answers).toEqual({ "sd3-1": 4 });
  });
});

describe("support topics", () => {
  const d16 = loadInstrument("d16");
  const trigger = d16.supportTriggers.find((entry) => entry.itemId === "d-12");

  it("appear when someone strongly agrees with a statement about harming others", () => {
    if (!trigger) throw new Error("D16 should have a support trigger.");
    expect(supportTopicsFor(d16, { [trigger.itemId]: trigger.atLeast })).toEqual([trigger.topic]);
    expect(supportTopicsFor(d16, { [trigger.itemId]: trigger.atLeast - 1 })).toEqual([]);
    expect(supportTopicsFor(d16, { [trigger.itemId]: null })).toEqual([]);
  });

  it("appear for a wish to get back at others only when someone strongly agrees", () => {
    for (const [id, itemId] of [
      ["d16", "d-02"],
      ["sd3", "sd3-21"],
      ["sd4", "sd4-26"],
    ] as const) {
      const instrument = loadInstrument(id);
      expect(supportTopicsFor(instrument, { [itemId]: 5 }), id).toEqual(["hurting-others"]);
      expect(supportTopicsFor(instrument, { [itemId]: 4 }), id).toEqual([]);
    }
  });

  it("never change a score", () => {
    const answers = answerAll(d16, 5);
    const quiet = { ...d16, supportTriggers: [] };
    const draft = { ...newDraft(d16, 1, now), answers, activeMs: 100_000 };
    expect(finishDraft(d16, draft, "live", randomId(), now).scores).toEqual(
      finishDraft(quiet, draft, "live", randomId(), now).scores,
    );
  });
});

describe("random ids", () => {
  it("are valid version 4 UUIDs", () => {
    expect(randomId()).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
    expect(randomId()).not.toBe(randomId());
  });
});
