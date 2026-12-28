import type {
  CheckIn,
  Entry,
  Experiment,
  GrowthState,
  HabitAnswer,
  StoreState,
} from "@/lib/store/schema";
import type { ExerciseId, ModuleId } from "./modules";

/** Form for a new experiment. The exercise "Make an if–then plan" can fill it in. */
export const PLAN_FORM = "experiment";

/** Pure changes to the saved document. Components hand them to `store.update`. */
type Change = (state: StoreState) => StoreState;
interface Stamp {
  id: string;
  at: string;
}

const change =
  (edit: (growth: GrowthState) => Partial<GrowthState>): Change =>
  (state) => ({ ...state, growth: { ...state.growth, ...edit(state.growth) } });

export type Part = Entry["parts"][number];

export function withoutKey<T>(record: Record<string, T>, key: string): Record<string, T> {
  return Object.fromEntries(Object.entries(record).filter(([name]) => name !== key));
}

const hasText = (parts: readonly Part[]) => parts.filter((part) => part.text.trim() !== "");

/** Keep what was typed so far. A form without any text leaves nothing behind. */
export const typeUnsaved = (form: string, typed: Record<string, string>): Change =>
  change(({ unsaved }) => {
    const fields = { ...unsaved[form], ...typed };
    return {
      unsaved: Object.values(fields).some((text) => text.trim() !== "")
        ? { ...unsaved, [form]: fields }
        : withoutKey(unsaved, form),
    };
  });

export const clearUnsaved = (form: string): Change =>
  change(({ unsaved }) => ({ unsaved: withoutKey(unsaved, form) }));

/** Tick off an exercise and move anything written into the journal. */
export const finishExercise = (
  exercise: ExerciseId,
  title: string,
  parts: readonly Part[],
  { id, at }: Stamp,
  entryId: string,
): Change =>
  change((growth) => {
    const filled = hasText(parts);
    return {
      done: [...growth.done, { id, exercise, at }],
      entries:
        filled.length > 0
          ? [
              ...growth.entries,
              { id: entryId, createdAt: at, editedAt: null, exercise, title, parts: filled },
            ]
          : growth.entries,
      unsaved: withoutKey(growth.unsaved, exercise),
    };
  });

export const addEntry = (title: string, text: string, { id, at }: Stamp, form: string): Change =>
  change((growth) => ({
    entries: [
      ...growth.entries,
      { id, createdAt: at, editedAt: null, exercise: null, title, parts: [{ label: "", text }] },
    ],
    unsaved: withoutKey(growth.unsaved, form),
  }));

export const editEntry = (id: string, parts: readonly Part[], at: string): Change =>
  change((growth) => ({
    entries: growth.entries.map((entry) =>
      entry.id === id ? { ...entry, parts: hasText(parts), editedAt: at } : entry,
    ),
  }));

export const deleteEntry = (id: string): Change =>
  change((growth) => ({ entries: growth.entries.filter((entry) => entry.id !== id) }));

export const addExperiment = (
  plan: Pick<Experiment, "situation" | "action" | "expectation">,
  { id, at }: Stamp,
  form: string,
): Change =>
  change((growth) => ({
    experiments: [...growth.experiments, { id, createdAt: at, ...plan, outcome: null }],
    unsaved: withoutKey(growth.unsaved, form),
  }));

export const finishExperiment = (
  id: string,
  outcome: NonNullable<Experiment["outcome"]>,
  form: string,
): Change =>
  change((growth) => ({
    experiments: growth.experiments.map((experiment) =>
      experiment.id === id ? { ...experiment, outcome } : experiment,
    ),
    unsaved: withoutKey(growth.unsaved, form),
  }));

export const deleteExperiment = (id: string): Change =>
  change((growth) => ({
    experiments: growth.experiments.filter((experiment) => experiment.id !== id),
  }));

export const addCheckIn = (
  habits: Record<ModuleId, HabitAnswer>,
  note: string,
  { id, at }: Stamp,
  form: string,
): Change =>
  change((growth) => ({
    checkIns: [...growth.checkIns, { id, at, habits, note: note.trim() } satisfies CheckIn],
    unsaved: withoutKey(growth.unsaved, form),
  }));

export const deleteCheckIn = (id: string): Change =>
  change((growth) => ({ checkIns: growth.checkIns.filter((checkIn) => checkIn.id !== id) }));
