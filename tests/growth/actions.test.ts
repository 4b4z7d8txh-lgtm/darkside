import { describe, expect, it } from "vitest";
import {
  addCheckIn,
  addEntry,
  addExperiment,
  clearUnsaved,
  deleteCheckIn,
  deleteEntry,
  deleteExperiment,
  editEntry,
  finishExercise,
  finishExperiment,
  typeUnsaved,
} from "@/lib/growth/actions";
import { emptyState, hasPersonalData, storeSchema, type StoreState } from "@/lib/store/schema";

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const at = "2026-06-01T09:00:00.000Z";
const later = "2026-06-08T09:00:00.000Z";

/** Run some changes in order, and check that the outcome could be saved and opened again. */
function after(...changes: ((state: StoreState) => StoreState)[]): StoreState["growth"] {
  const state = changes.reduce((current, change) => change(current), emptyState());
  expect(storeSchema.parse(JSON.parse(JSON.stringify(state)))).toEqual(state);
  return state.growth;
}

describe("unsaved text", () => {
  it("keeps every field of a form, and forgets a form once it's empty", () => {
    const typed = [
      typeUnsaved("ask-them", { "what-happened": "We argued" }),
      typeUnsaved("ask-them", { "my-guess": "She was hurt" }),
      typeUnsaved("listen", { learned: "A lot" }),
    ];
    expect(after(...typed).unsaved).toEqual({
      "ask-them": { "what-happened": "We argued", "my-guess": "She was hurt" },
      listen: { learned: "A lot" },
    });
    expect(after(...typed, typeUnsaved("listen", { learned: "  " })).unsaved).not.toHaveProperty(
      "listen",
    );
    expect(Object.keys(after(...typed, clearUnsaved("ask-them")).unsaved)).toEqual(["listen"]);
  });
});

describe("finishing an exercise", () => {
  const parts = [
    { label: "What happened", text: "We argued" },
    { label: "My guess", text: " " },
  ];

  it("ticks it off and moves the notes to the journal without the empty parts", () => {
    const growth = after(
      typeUnsaved("ask-them", { "what-happened": "We argued" }),
      finishExercise("ask-them", "Ask instead of guessing", parts, { id: id(1), at }, id(2)),
    );
    expect(growth.done).toEqual([{ id: id(1), exercise: "ask-them", at }]);
    expect(growth.entries).toEqual([
      {
        id: id(2),
        createdAt: at,
        editedAt: null,
        exercise: "ask-them",
        title: "Ask instead of guessing",
        parts: [{ label: "What happened", text: "We argued" }],
      },
    ]);
    expect(growth.unsaved).toEqual({});
  });

  it("adds nothing to the journal when nothing was written", () => {
    const growth = after(finishExercise("listen", "Listen to the end", [], { id: id(1), at }, id(2)));
    expect(growth.done).toHaveLength(1);
    expect(growth.entries).toEqual([]);
  });
});

describe("journal, experiments and check-ins", () => {
  it("adds, edits and deletes an entry", () => {
    const add = addEntry("Entry", "First version", { id: id(1), at }, "journal-free");
    const edit = editEntry(id(1), [{ label: "", text: "Second version" }], later);
    expect(after(add, edit).entries).toEqual([
      {
        id: id(1),
        createdAt: at,
        editedAt: later,
        exercise: null,
        title: "Entry",
        parts: [{ label: "", text: "Second version" }],
      },
    ]);
    expect(after(add, deleteEntry(id(1))).entries).toEqual([]);
  });

  it("keeps an experiment open until there's a result", () => {
    const plan = { situation: "Alex is late", action: "ask first", expectation: "A row" };
    const add = addExperiment(plan, { id: id(1), at }, "experiment");
    const outcome = { at: later, happened: "No row", compared: "better", takeaway: "" } as const;
    expect(after(add).experiments).toEqual([
      { id: id(1), createdAt: at, ...plan, outcome: null },
    ]);
    const typed = typeUnsaved(`outcome-${id(1)}`, { happened: "No row" });
    const finished = after(add, typed, finishExperiment(id(1), outcome, `outcome-${id(1)}`));
    expect(finished.experiments[0]?.outcome).toEqual(outcome);
    expect(finished.unsaved).toEqual({});
    expect(after(add, deleteExperiment(id(1))).experiments).toEqual([]);
  });

  it("saves a check-in with its note, and tells no occasion from not at all", () => {
    const habits = {
      perspective: 0,
      emotions: null,
      repair: 1,
      communication: 2,
      values: 1,
      "self-compassion": 0,
    } as const;
    const add = addCheckIn(habits, "  Slept badly ", { id: id(1), at }, "check-in");
    expect(after(add).checkIns).toEqual([{ id: id(1), at, habits, note: "Slept badly" }]);
    expect(after(add, deleteCheckIn(id(1))).checkIns).toEqual([]);
  });

  it("counts as personal data", () => {
    expect(hasPersonalData(emptyState())).toBe(false);
    for (const change of [
      typeUnsaved("listen", { learned: "A lot" }),
      addEntry("Entry", "Text", { id: id(1), at }, "journal-free"),
      finishExercise("listen", "Listen to the end", [], { id: id(1), at }, id(2)),
    ]) {
      expect(hasPersonalData(change(emptyState()))).toBe(true);
    }
  });
});

describe("saved documents from before the program existed", () => {
  it("open with an empty program", () => {
    const { growth, ...older } = emptyState();
    expect(growth.done).toEqual([]);
    expect(storeSchema.parse(older)).toEqual(emptyState());
  });
});
