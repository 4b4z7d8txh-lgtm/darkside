import type { InstrumentFile } from "@/lib/instruments/schema";
import type { ScaleScore } from "@/lib/instruments/scoring";

/** The questionnaire that observers answer too. The demo shows a made-up round. */
export const OBSERVED = { live: "ipip-impact", demo: "demo-impact" } as const;

/** Below this, an average would give single people away. */
export const MIN_ANSWERS = 3;
export const MAX_ANSWERS = 5;
export const OPEN_DAYS = 30;

const DAY_MS = 86_400_000;

/** What one observer sends: a total for each scale, or null where they couldn't judge. */
export type Totals = Record<string, number | null>;
/** What the owner gets: an average for each scale, or null where too few could judge. */
export type Averages = Record<string, number | null>;

export interface FormScale {
  id: string;
  itemCount: number;
}

/** Midnight (UTC) after the last day of a round that starts now. No finer time is ever stored. */
export function expiryFor(now: Date): Date {
  const today = Math.floor(now.getTime() / DAY_MS) * DAY_MS;
  return new Date(today + (OPEN_DAYS + 1) * DAY_MS);
}

/** The last day on which people can answer, as YYYY-MM-DD. */
export function lastDay(expiresAt: Date): string {
  return new Date(expiresAt.getTime() - DAY_MS).toISOString().slice(0, 10);
}

/** Only totals leave the observer's browser, never the single answers. */
export function toTotals(scores: ScaleScore[]): Totals {
  return Object.fromEntries(
    scores.map(({ subscaleId, raw, total }) => [
      subscaleId,
      raw === null ? null : Math.round(raw * total),
    ]),
  );
}

/** Whether totals from outside could have come from this form. */
export function plausible(form: InstrumentFile, totals: Totals): boolean {
  const { min, max } = form.responseScale;
  const values = Object.values(totals);
  return (
    values.length === form.subscales.length &&
    values.some((total) => total !== null) &&
    form.subscales.every(({ id, itemIds }) => {
      const total = totals[id];
      if (total === undefined) return false;
      return total === null || (total >= min * itemIds.length && total <= max * itemIds.length);
    })
  );
}

export function averageTotals(scales: FormScale[], answers: Totals[]): Averages {
  return Object.fromEntries(
    scales.map(({ id, itemCount }) => {
      const totals = answers.flatMap((answer) => answer[id] ?? []);
      if (totals.length < MIN_ANSWERS) return [id, null];
      const mean = totals.reduce((sum, total) => sum + total, 0) / totals.length / itemCount;
      return [id, Math.round(mean * 10) / 10];
    }),
  );
}
