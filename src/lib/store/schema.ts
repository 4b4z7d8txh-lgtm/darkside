import { z } from "zod";
import { QUALITY_FLAGS } from "@/lib/instruments/quality";
import { SUPPORT_TOPICS } from "@/lib/instruments/schema";

/** Raise this when the terms change in a way people should agree to again. */
export const CONSENT_VERSION = 1;

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const timestamp = z.iso.datetime();

const consentSchema = z.object({
  version: z.number().int().positive(),
  acceptedAt: timestamp,
});

const settingsSchema = z.object({
  /** null means "use the site's default region". */
  region: z.string().nullable(),
});

/** An unfinished questionnaire. The only place item-level answers are ever kept. */
export const draftSchema = z.object({
  instrumentId: slug,
  instrumentVersion: z.string(),
  seed: z.number().int().nonnegative(),
  startedAt: timestamp,
  activeMs: z.number().nonnegative(),
  page: z.number().int().nonnegative(),
  answers: z.record(slug, z.number().int().nullable()),
});
export type Draft = z.infer<typeof draftSchema>;

/** A finished questionnaire: scale scores only, never the answers behind them. */
export const resultSchema = z.object({
  id: z.uuid(),
  instrumentId: slug,
  instrumentVersion: z.string(),
  completedAt: timestamp,
  scores: z.array(
    z.object({
      subscaleId: slug,
      raw: z.number().nullable(),
      answered: z.number().int().nonnegative(),
      total: z.number().int().positive(),
    }),
  ),
  quality: z.object({
    flags: z.array(z.enum(QUALITY_FLAGS)),
    secondsPerItem: z.number().nullable(),
    attentionMissed: z.number().int().nonnegative(),
    attentionTotal: z.number().int().nonnegative(),
    skipped: z.number().int().nonnegative(),
  }),
  supportTopics: z.array(z.enum(SUPPORT_TOPICS)),
});
export type Result = z.infer<typeof resultSchema>;

/** Long enough for any journal entry, short enough to keep one page from filling the storage. */
export const MAX_TEXT = 20_000;
const written = z.string().max(MAX_TEXT);

/** Something the person wrote: a finished exercise, an answer to a prompt, or free text. */
export const entrySchema = z.object({
  id: z.uuid(),
  createdAt: timestamp,
  editedAt: timestamp.nullable(),
  /** The exercise it came from, if any. */
  exercise: slug.nullable(),
  title: z.string(),
  /** The labels are saved too, so an entry stays readable if the exercise changes later. */
  parts: z.array(z.object({ label: z.string(), text: written })),
});
export type Entry = z.infer<typeof entrySchema>;

export const COMPARISONS = ["better", "same", "worse"] as const;

/** Something to try with other people: what's expected, and afterwards what happened. */
export const experimentSchema = z.object({
  id: z.uuid(),
  createdAt: timestamp,
  situation: written,
  action: written,
  expectation: written,
  outcome: z
    .object({
      at: timestamp,
      happened: written,
      compared: z.enum(COMPARISONS),
      takeaway: written,
    })
    .nullable(),
});
export type Experiment = z.infer<typeof experimentSchema>;

/** 0 = not at all, 1 = once or twice, 2 = several times, null = there was no occasion. */
export const habitAnswerSchema = z.literal([0, 1, 2]).nullable();
export type HabitAnswer = z.infer<typeof habitAnswerSchema>;

export const checkInSchema = z.object({
  id: z.uuid(),
  at: timestamp,
  habits: z.record(slug, habitAnswerSchema),
  note: written,
});
export type CheckIn = z.infer<typeof checkInSchema>;

const growthSchema = z.object({
  done: z.array(z.object({ id: z.uuid(), exercise: slug, at: timestamp })),
  entries: z.array(entrySchema),
  experiments: z.array(experimentSchema),
  checkIns: z.array(checkInSchema),
  /** Text that hasn't been saved yet, by form and field, so nobody loses what they typed. */
  unsaved: z.record(z.string(), z.record(z.string(), written)),
});
export type GrowthState = z.infer<typeof growthSchema>;

export const emptyGrowth = (): GrowthState => ({
  done: [],
  entries: [],
  experiments: [],
  checkIns: [],
  unsaved: {},
});

/** A round of the 360° mirror. The keys open it on the server. */
export const roundSchema = z.object({
  id: z.uuid(),
  instrumentId: slug,
  createdAt: timestamp,
  /** The last day on which people can answer. */
  lastDay: z.iso.date(),
  /** The key in the link for observers. */
  linkKey: z.string(),
  /** null once nothing about this round is left on the server. */
  ownerKey: z.string().nullable(),
  /** How many people had answered when we last asked. */
  answered: z.number().int().nonnegative(),
  closed: z
    .object({ at: timestamp, averages: z.record(slug, z.number().nullable()) })
    .nullable(),
});
export type Round = z.infer<typeof roundSchema>;

/** Parts added after the first version get a default, so older documents still open. */
export const storeSchema = z.object({
  schemaVersion: z.literal(1),
  consent: consentSchema.nullable(),
  settings: settingsSchema,
  drafts: z.record(slug, draftSchema),
  results: z.array(resultSchema),
  growth: growthSchema.default(emptyGrowth),
  rounds: z.array(roundSchema).default(() => []),
});
export type StoreState = z.infer<typeof storeSchema>;

export function emptyState(): StoreState {
  return {
    schemaVersion: 1,
    consent: null,
    settings: { region: null },
    drafts: {},
    results: [],
    growth: emptyGrowth(),
    rounds: [],
  };
}

export function hasConsent(state: StoreState): boolean {
  return state.consent?.version === CONSENT_VERSION;
}

export type SavedKind =
  | "results"
  | "drafts"
  | "done"
  | "entries"
  | "experiments"
  | "checkIns"
  | "unsaved"
  | "rounds";

/** What a person would miss if it were deleted. Kinds with nothing in them are left out. */
export function countSaved({ results, drafts, growth, rounds }: StoreState): [SavedKind, number][] {
  const counts: [SavedKind, number][] = [
    ["results", results.length],
    ["drafts", Object.keys(drafts).length],
    ["done", new Set(growth.done.map((done) => done.exercise)).size],
    ["entries", growth.entries.length],
    ["experiments", growth.experiments.length],
    ["checkIns", growth.checkIns.length],
    ["unsaved", Object.keys(growth.unsaved).length],
    ["rounds", rounds.length],
  ];
  return counts.filter(([, count]) => count > 0);
}

export const hasPersonalData = (state: StoreState): boolean => countSaved(state).length > 0;
