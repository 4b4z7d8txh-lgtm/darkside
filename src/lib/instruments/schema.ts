import { z } from "zod";

/** Marker for item text nobody has supplied yet. A live questionnaire may never contain it. */
export const PLACEHOLDER = "ITEM_TEXT_REQUIRED";

const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
/** Key into data/references.json. */
const referenceId = id;
/** Marks numbers and wording that were made up. Only demo questionnaires may use it. */
export const INVENTED = "invented-for-demo";

export const SUPPORT_TOPICS = [
  "distress",
  "self-harm",
  "hurting-others",
  "being-hurt",
  "conflict",
  "pressure",
] as const;
export type SupportTopic = (typeof SUPPORT_TOPICS)[number];

const itemSchema = z.strictObject({
  id,
  number: z.number().int().positive(),
  text: z.string().min(1),
  /** The same statement for someone who answers about another person. */
  observerText: z.string().min(1).optional(),
  reverse: z.boolean(),
  /** Content some people would rather know about before they start. */
  topics: z.array(z.enum(["sex", "law", "violence"])).optional(),
});

const subscaleSchema = z.strictObject({
  id,
  /** Links the scale to its plain-language text. */
  construct: id,
  name: z.string().min(1),
  itemIds: z.array(id).min(2),
});

const reliabilitySchema = z.strictObject({
  value: z.number().min(0).max(1),
  kind: z.enum(["alpha", "omega", "retest"]),
  note: z.string().optional(),
});

const normSchema = z.strictObject({
  id,
  subscaleId: id,
  /** Exactly one norm per subscale is used for the headline percentile. */
  primary: z.boolean(),
  /** The unit the source reports in. Converted to the scoring unit when used. */
  metric: z.enum(["mean", "sum"]),
  mean: z.number(),
  sd: z.number().positive(),
  n: z.number().int().positive(),
  reliability: reliabilitySchema,
  sample: z.strictObject({
    label: z.string().min(1),
    description: z.string().min(1),
    country: z.string().min(1),
    language: z.string().min(1),
    representative: z.boolean(),
  }),
  source: referenceId,
  derivation: z.string().optional(),
});

const attentionCheckSchema = z.strictObject({
  id,
  text: z.string().min(1),
  expected: z.number().int(),
  /** Shown after this many scored items. */
  afterItem: z.number().int().nonnegative(),
});

export const instrumentSchema = z
  .strictObject({
    schemaVersion: z.literal(1),
    id,
    version: z.string().regex(/^\d+\.\d+\.\d+$/),
    mode: z.enum(["live", "demo"]),
    language: z.string().min(2),
    family: z.enum(["dark-traits", "dark-core", "impact", "context", "demo"]),
    name: z.string().min(1),
    shortName: z.string().min(1),
    /** Set when one questionnaire comes in several lengths and the person picks one. */
    lengthLabel: z.string().min(1).optional(),
    minutes: z.number().int().positive(),
    measures: z.string().min(1),
    citation: referenceId.nullable(),
    licence: z.strictObject({
      /** "no-permission" closes the questionnaire, whatever the reason. The note says why. */
      status: z.enum([
        "public-domain",
        "open-licence",
        "free-with-conditions",
        "non-commercial",
        "unclear",
        "no-permission",
        "demo",
      ]),
      note: z.string().min(1),
      checkBeforeLaunch: z.boolean(),
    }),
    itemTextSource: z.strictObject({
      status: z.enum(["verified", "incomplete", "demo"]),
      checkedOn: isoDate,
      sources: z.array(referenceId),
      summary: z.string().min(1),
    }),
    instructions: z.string().min(1),
    instructionsSource: z.union([z.literal("own-wording"), referenceId]),
    /** Set when other people can answer it too, in the 360° mirror. */
    observer: z
      .strictObject({
        name: z.string().min(1),
        instructions: z.string().min(1),
        /** The study that supports turning the statements around like this. */
        method: referenceId,
        note: z.string().min(1),
      })
      .optional(),
    responseScale: z
      .strictObject({
        min: z.number().int(),
        max: z.number().int(),
        minLabel: z.string().min(1),
        maxLabel: z.string().min(1),
        source: z.union([z.literal("own-wording"), referenceId]),
      })
      .refine((s) => s.max > s.min, "The top of the response scale must be above the bottom."),
    itemOrder: z.enum(["fixed", "random"]),
    items: z.array(itemSchema).min(2),
    subscales: z.array(subscaleSchema).min(1),
    scoring: z.strictObject({
      method: z.enum(["mean", "sum"]),
      missing: z.literal("require-all"),
      source: z.union([z.literal("own-wording"), referenceId]),
    }),
    norms: z.array(normSchema),
    retest: z.array(
      z.strictObject({
        value: z.number().min(0).max(1),
        interval: z.string(),
        note: z.string().optional(),
        source: referenceId,
      }),
    ),
    attentionChecks: z.array(attentionCheckSchema),
    quality: z.strictObject({
      minSecondsPerItem: z.number().positive(),
      flagNoVariance: z.boolean(),
      source: z.union([z.literal("own-wording"), referenceId]),
    }),
    /** Strong agreement here shows support links. It never changes a score. */
    supportTriggers: z.array(
      z.strictObject({
        itemId: id,
        atLeast: z.number().int(),
        topic: z.enum(SUPPORT_TOPICS),
      }),
    ),
    limits: z.array(z.string().min(1)).min(1),
    limitSources: z.array(referenceId),
  })
  .superRefine((instrument, ctx) => {
    const fail = (message: string) => ctx.addIssue({ code: "custom", message });
    const itemIds = instrument.items.map((item) => item.id);
    const known = new Set(itemIds);
    const { min, max } = instrument.responseScale;

    if (known.size !== itemIds.length) fail("Item ids must be unique.");
    if (new Set(instrument.items.map((item) => item.number)).size !== itemIds.length) {
      fail("Item numbers must be unique.");
    }

    if (instrument.items.some((item) => Boolean(item.observerText) !== Boolean(instrument.observer))) {
      fail("Every statement needs a version for observers, or none of them.");
    }

    const scored = instrument.subscales.flatMap((subscale) => subscale.itemIds);
    if (new Set(scored).size !== scored.length) fail("An item may only belong to one subscale.");
    for (const itemId of scored) {
      if (!known.has(itemId)) fail(`Subscale refers to an unknown item: ${itemId}.`);
    }
    for (const itemId of itemIds) {
      if (!scored.includes(itemId)) fail(`Item ${itemId} is not used by any subscale.`);
    }

    const subscaleIds = new Set(instrument.subscales.map((subscale) => subscale.id));
    if (subscaleIds.size !== instrument.subscales.length) fail("Subscale ids must be unique.");
    for (const norm of instrument.norms) {
      if (!subscaleIds.has(norm.subscaleId)) fail(`Norm ${norm.id} has an unknown subscale.`);
    }
    for (const subscaleId of subscaleIds) {
      const norms = instrument.norms.filter((norm) => norm.subscaleId === subscaleId);
      const primaries = norms.filter((norm) => norm.primary).length;
      if (norms.length > 0 && primaries !== 1) {
        fail(`Subscale ${subscaleId} needs exactly one primary norm, found ${primaries}.`);
      }
    }

    for (const check of instrument.attentionChecks) {
      if (check.expected < min || check.expected > max) {
        fail(`Attention check ${check.id} expects an answer outside the response scale.`);
      }
      if (check.afterItem > itemIds.length) fail(`Attention check ${check.id} is out of range.`);
      if (known.has(check.id)) fail(`Attention check ${check.id} clashes with an item id.`);
    }
    for (const trigger of instrument.supportTriggers) {
      if (!known.has(trigger.itemId)) fail(`Support trigger for unknown item ${trigger.itemId}.`);
    }
    if (instrument.mode === "live" && instrument.norms.some((norm) => norm.source === INVENTED)) {
      fail("A live questionnaire can't use invented norms.");
    }
  });

export type InstrumentFile = z.infer<typeof instrumentSchema>;
export type Item = InstrumentFile["items"][number];
export type Subscale = InstrumentFile["subscales"][number];
export type Norm = InstrumentFile["norms"][number];
export type AttentionCheck = InstrumentFile["attentionChecks"][number];
export type Family = InstrumentFile["family"];
export type Mode = InstrumentFile["mode"];

/** `null` means the person chose to skip the question. */
export type Answer = number | null;
export type Answers = Record<string, Answer>;

/**
 * - `full-text`: we had the whole paper and checked the facts we use in it
 * - `abstract`: we read the abstract, not the paper
 * - `search-summary`: we only saw it quoted or summarised in search results
 * - `web-page`: an official page, such as a helpline's own site
 */
export const READ_LEVELS = ["full-text", "abstract", "search-summary", "web-page"] as const;
export type ReadLevel = (typeof READ_LEVELS)[number];

export const referenceSchema = z.strictObject({
  authors: z.string().min(1),
  year: z.number().int().min(1900).max(2100),
  title: z.string().min(1),
  container: z.string().min(1),
  doi: z.string().regex(/^10\.\d{4,9}\/\S+$/).optional(),
  url: z.url().optional(),
  licence: z.string().optional(),
  /** How closely we read the source ourselves. See READ_LEVELS. */
  read: z.enum(READ_LEVELS),
  note: z.string().optional(),
  /** Set when only docs/instrument-research.md cites it, so the app itself leaves it out. */
  scope: z.literal("research-notes").optional(),
});
export type Reference = z.infer<typeof referenceSchema>;
export const referencesSchema = z.record(id, referenceSchema);
