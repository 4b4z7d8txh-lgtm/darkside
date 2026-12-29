import { z } from "zod";
import type { Mode } from "@/lib/instruments/schema";
import { storeSchema, type StoreState } from "./schema";

/** Raise this together with `schemaVersion` when older copies of the app can't read the file. */
const FORMAT = 1;
export const MAX_FILE_BYTES = 10_000_000;

const fileSchema = z.object({
  app: z.literal("mirror"),
  format: z.literal(FORMAT),
  mode: z.enum(["live", "demo"]),
  exportedAt: z.iso.datetime(),
  data: storeSchema,
});
export type SavedFile = z.infer<typeof fileSchema>;

/** Everything one mode has saved, as a file the person can keep or load somewhere else. */
export function toFile(state: StoreState, mode: Mode, now: Date): { name: string; text: string } {
  const file: SavedFile = {
    app: "mirror",
    format: FORMAT,
    mode,
    exportedAt: now.toISOString(),
    data: state,
  };
  const pad = (value: number) => String(value).padStart(2, "0");
  const day = [now.getFullYear(), pad(now.getMonth() + 1), pad(now.getDate())].join("-");
  return { name: `mirror-${day}.json`, text: JSON.stringify(file, null, 2) };
}

export const FILE_PROBLEMS = ["too-big", "not-mirror", "newer", "other-mode", "damaged"] as const;
export type FileProblem = (typeof FILE_PROBLEMS)[number];

const headSchema = z.object({
  app: z.literal("mirror"),
  format: z.number(),
  mode: z.enum(["live", "demo"]),
});

export function readFile(
  text: string,
  mode: Mode,
): { ok: true; file: SavedFile } | { ok: false; problem: FileProblem } {
  const no = (problem: FileProblem) => ({ ok: false as const, problem });
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return no("not-mirror");
  }
  const head = headSchema.safeParse(parsed);
  if (!head.success) return no("not-mirror");
  if (head.data.format > FORMAT) return no("newer");
  if (head.data.mode !== mode) return no("other-mode");
  const file = fileSchema.safeParse(parsed);
  return file.success ? { ok: true, file: file.data } : no("damaged");
}

/**
 * Put a file in place of what's saved. An agreement given in this browser stays valid, and a
 * round that's still open stays too: its key exists nowhere else.
 */
export const loadFile =
  (file: SavedFile) =>
  (state: StoreState): StoreState => {
    const loaded = new Set(file.data.rounds.map((round) => round.id));
    const open = state.rounds.filter((round) => !round.closed && !loaded.has(round.id));
    return {
      ...file.data,
      consent: state.consent ?? file.data.consent,
      rounds: [...file.data.rounds, ...open],
    };
  };
