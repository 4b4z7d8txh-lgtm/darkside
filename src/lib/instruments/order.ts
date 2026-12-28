import type { InstrumentFile } from "./schema";

export interface Prompt {
  id: string;
  text: string;
  kind: "item" | "check";
}

/** Small seeded generator, so a shuffled order survives a page reload. */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(list: readonly T[], random: () => number): T[] {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j] as T, result[i] as T];
  }
  return result;
}

/** Everything the person sees, in order: scored items with attention checks slotted in. */
export function buildPrompts(
  instrument: Pick<InstrumentFile, "items" | "itemOrder" | "attentionChecks">,
  seed: number,
): Prompt[] {
  const items =
    instrument.itemOrder === "random"
      ? shuffle(instrument.items, seededRandom(seed))
      : [...instrument.items].sort((a, b) => a.number - b.number);

  const prompts: Prompt[] = [];
  const checksAfter = (count: number) => {
    for (const check of instrument.attentionChecks) {
      if (check.afterItem === count) prompts.push({ id: check.id, text: check.text, kind: "check" });
    }
  };
  checksAfter(0);
  items.forEach((item, index) => {
    prompts.push({ id: item.id, text: item.text, kind: "item" });
    checksAfter(index + 1);
  });
  return prompts;
}

export function paginate<T>(list: readonly T[], size: number): T[][] {
  const pages: T[][] = [];
  for (let i = 0; i < list.length; i += size) pages.push(list.slice(i, i + size));
  return pages;
}
