import "server-only";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { shortCitation } from "./citation";
import { canRun, liveBlockReasons, type BlockReason } from "./gate";
import {
  instrumentSchema,
  referencesSchema,
  type InstrumentFile,
  type Mode,
  type Reference,
} from "./schema";

const DATA_DIR = path.join(process.cwd(), "data");

function readJson(file: string): unknown {
  return JSON.parse(readFileSync(file, "utf8"));
}

function loadFolder(folder: string, mode: Mode): InstrumentFile[] {
  return readdirSync(folder, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
    .map((entry) => {
      const parsed = instrumentSchema.safeParse(readJson(path.join(folder, entry.name)));
      if (!parsed.success) {
        const problems = parsed.error.issues
          .map((issue) => `  ${issue.path.join(".") || "file"}: ${issue.message}`)
          .join("\n");
        throw new Error(`${entry.name} is not a valid questionnaire file:\n${problems}`);
      }
      if (`${parsed.data.id}.json` !== entry.name) {
        throw new Error(`${entry.name} holds the id "${parsed.data.id}". They must match.`);
      }
      if (parsed.data.mode !== mode) {
        throw new Error(`${entry.name} is marked "${parsed.data.mode}" but sits in the ${mode} folder.`);
      }
      return parsed.data;
    });
}

let cache: { instruments: Map<string, InstrumentFile>; references: Record<string, Reference> } | null =
  null;

function load() {
  if (cache) return cache;
  const all = [
    ...loadFolder(path.join(DATA_DIR, "instruments"), "live"),
    ...loadFolder(path.join(DATA_DIR, "instruments", "demo"), "demo"),
  ];
  const instruments = new Map(all.map((instrument) => [instrument.id, instrument]));
  if (instruments.size !== all.length) throw new Error("Two questionnaire files share an id.");
  const references = referencesSchema.parse(readJson(path.join(DATA_DIR, "references.json")));
  cache = { instruments, references };
  return cache;
}

/** Order used wherever questionnaires are listed. Anything new goes to the end. */
const LIST_ORDER = [
  "d16",
  "d70",
  "d35",
  "sd4",
  "sd3",
  "ipip-impact",
  "meos-sf",
  "ecq",
  "mini-ipip",
];

export function getInstruments(): InstrumentFile[] {
  const rank = (id: string) => {
    const index = LIST_ORDER.indexOf(id);
    return index === -1 ? LIST_ORDER.length : index;
  };
  return [...load().instruments.values()].sort((a, b) => rank(a.id) - rank(b.id));
}

export function getInstrument(id: string): InstrumentFile | undefined {
  return load().instruments.get(id);
}

/**
 * The only way a page may obtain question text. Returns undefined for anything that
 * isn't allowed to run in the given mode, so blocked text never leaves the server.
 */
export function getRunnableInstrument(id: string, mode: Mode): InstrumentFile | undefined {
  const instrument = getInstrument(id);
  return instrument && canRun(instrument, mode) ? instrument : undefined;
}

export function getReferences(): Record<string, Reference> {
  return load().references;
}

/** Short citations by reference id, such as "Moshagen et al., 2018". */
export type Citations = Record<string, string>;

export function getCitations(): Citations {
  return Object.fromEntries(
    Object.entries(getReferences()).map(([id, reference]) => [id, shortCitation(reference)]),
  );
}

/** Everything about a questionnaire except its questions. Safe to send to any page. */
export interface InstrumentSummary
  extends Omit<
    InstrumentFile,
    "items" | "subscales" | "attentionChecks" | "supportTriggers" | "instructions"
  > {
  itemCount: number;
  reverseCount: number;
  topics: string[];
  subscales: { id: string; construct: string; name: string; itemCount: number }[];
  blockReasons: BlockReason[];
}

export function summarise(instrument: InstrumentFile): InstrumentSummary {
  const {
    items,
    subscales,
    attentionChecks: _checks,
    supportTriggers: _triggers,
    instructions: _instructions,
    ...rest
  } = instrument;
  return {
    ...rest,
    itemCount: items.length,
    reverseCount: items.filter((item) => item.reverse).length,
    topics: [...new Set(items.flatMap((item) => item.topics ?? []))],
    subscales: subscales.map(({ id, construct, name, itemIds }) => ({
      id,
      construct,
      name,
      itemCount: itemIds.length,
    })),
    blockReasons: liveBlockReasons(instrument),
  };
}

export function getSummaries(mode: Mode): InstrumentSummary[] {
  return getInstruments()
    .filter((instrument) => instrument.mode === mode)
    .map(summarise);
}
