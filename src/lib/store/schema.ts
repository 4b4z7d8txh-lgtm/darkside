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

export const storeSchema = z.object({
  schemaVersion: z.literal(1),
  consent: consentSchema.nullable(),
  settings: settingsSchema,
  drafts: z.record(slug, draftSchema),
  results: z.array(resultSchema),
});
export type StoreState = z.infer<typeof storeSchema>;

export function emptyState(): StoreState {
  return {
    schemaVersion: 1,
    consent: null,
    settings: { region: null },
    drafts: {},
    results: [],
  };
}

export function hasConsent(state: StoreState): boolean {
  return state.consent?.version === CONSENT_VERSION;
}

/** True when there is anything a person would miss if it were deleted. */
export function hasPersonalData(state: StoreState): boolean {
  return state.results.length > 0 || Object.keys(state.drafts).length > 0;
}
