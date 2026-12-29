import { PLACEHOLDER, type InstrumentFile } from "./schema";

export const BLOCK_REASONS = [
  "placeholder-text",
  "text-not-verified",
  "demo-only",
  "no-citation",
  "no-licence-note",
  "no-permission",
] as const;
export type BlockReason = (typeof BLOCK_REASONS)[number];

export class InstrumentBlockedError extends Error {
  constructor(
    readonly instrumentId: string,
    readonly reasons: BlockReason[],
  ) {
    super(`Questionnaire "${instrumentId}" can't be used live: ${reasons.join(", ")}.`);
    this.name = "InstrumentBlockedError";
  }
}

/** Every reason a questionnaire can't be used outside demo mode. An empty list means it can. */
export function liveBlockReasons(instrument: InstrumentFile): BlockReason[] {
  const reasons: BlockReason[] = [];
  if (instrument.items.some((item) => item.text.includes(PLACEHOLDER))) {
    reasons.push("placeholder-text");
  }
  if (instrument.mode === "demo") reasons.push("demo-only");
  else if (instrument.itemTextSource.status !== "verified") reasons.push("text-not-verified");
  if (!instrument.citation) reasons.push("no-citation");
  if (!instrument.licence.note.trim()) reasons.push("no-licence-note");
  if (instrument.licence.status === "no-permission") reasons.push("no-permission");
  return reasons;
}

/** What to tell people about a closed questionnaire: is it the wording or the permission? */
export const closedBecauseOf = (reasons: BlockReason[]): "permission" | "wording" =>
  reasons.includes("no-permission") ? "permission" : "wording";

export function isLiveReady(instrument: InstrumentFile): boolean {
  return liveBlockReasons(instrument).length === 0;
}

export function assertLiveReady(instrument: InstrumentFile): void {
  const reasons = liveBlockReasons(instrument);
  if (reasons.length > 0) throw new InstrumentBlockedError(instrument.id, reasons);
}

/** Live mode runs live questionnaires. Demo mode runs demo questionnaires. Nothing crosses over. */
export function canRun(instrument: InstrumentFile, mode: "live" | "demo"): boolean {
  if (mode === "live") return isLiveReady(instrument);
  return (
    instrument.mode === "demo" &&
    !instrument.items.some((item) => item.text.includes(PLACEHOLDER))
  );
}
