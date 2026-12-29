import type { Mode } from "@/lib/instruments/schema";
import { emptyState, storeSchema, type StoreState } from "./schema";

export type Persistence = "device" | "tab";

export const storeKey = (mode: Mode) => `mirror:${mode}`;
export const damagedKey = (mode: Mode) => `mirror:${mode}:damaged`;

export interface StoreSnapshot {
  state: StoreState;
  persistence: Persistence;
  /** The browser refused to save. Data lives only in this page until it closes. */
  saveFailed: boolean;
  /** Text of a saved document that could not be read, kept so nothing is lost silently. */
  damaged: string | null;
}

type Areas = { device: Storage; tab: Storage };

function readItem(area: Storage | undefined, key: string): string | null {
  try {
    return area?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

function parseDocument(text: string): StoreState | null {
  try {
    const parsed = storeSchema.safeParse(JSON.parse(text));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/**
 * All personal data for one mode, held in this browser. The document lives in exactly one
 * place: localStorage ("device") or sessionStorage ("tab"). The demo never leaves its tab.
 */
export class BrowserStore {
  private snapshot: StoreSnapshot | null = null;
  private listeners = new Set<() => void>();
  private readonly key: string;
  /** Where the document goes unless the person chooses otherwise. */
  private readonly usual: Persistence;

  constructor(
    readonly mode: Mode,
    private readonly areas: () => Areas,
  ) {
    this.key = storeKey(mode);
    this.usual = mode === "demo" ? "tab" : "device";
  }

  private area(persistence: Persistence): Storage | undefined {
    try {
      return this.areas()[persistence];
    } catch {
      return undefined;
    }
  }

  private read(): StoreSnapshot {
    for (const persistence of new Set(["tab", this.usual] as const)) {
      const area = this.area(persistence);
      const text = readItem(area, this.key);
      if (text === null) continue;
      const state = parseDocument(text);
      const damaged = readItem(area, damagedKey(this.mode));
      if (state) return { state, persistence, saveFailed: false, damaged };
      try {
        area?.setItem(damagedKey(this.mode), text);
        area?.removeItem(this.key);
      } catch {
        // Nothing more can be done. The text is still returned below.
      }
      return { state: emptyState(), persistence, saveFailed: false, damaged: text };
    }
    return {
      state: emptyState(),
      persistence: this.usual,
      saveFailed: false,
      damaged: readItem(this.area(this.usual), damagedKey(this.mode)),
    };
  }

  getSnapshot = (): StoreSnapshot => {
    this.snapshot ??= this.read();
    return this.snapshot;
  };

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  private publish(snapshot: StoreSnapshot) {
    this.snapshot = snapshot;
    for (const listener of this.listeners) listener();
  }

  private write(state: StoreState, persistence: Persistence): boolean {
    try {
      const area = this.area(persistence);
      if (!area) return false;
      area.setItem(this.key, JSON.stringify(state));
      return true;
    } catch {
      return false;
    }
  }

  update = (change: (state: StoreState) => StoreState): void => {
    const current = this.getSnapshot();
    const state = change(current.state);
    if (state === current.state) return;
    this.publish({ ...current, state, saveFailed: !this.write(state, current.persistence) });
  };

  /** Move everything to the other storage area and leave nothing behind. */
  setPersistence = (persistence: Persistence): void => {
    const current = this.getSnapshot();
    if (current.persistence === persistence || this.mode === "demo") return;
    const saved = this.write(current.state, persistence);
    if (saved) {
      try {
        this.area(current.persistence)?.removeItem(this.key);
      } catch {
        // The copy that matters was written. Leave the old one to the delete button.
      }
    }
    this.publish({
      ...current,
      persistence: saved ? persistence : current.persistence,
      saveFailed: !saved,
    });
  };

  /** Remove every trace of this mode from the browser. */
  clear = (): void => {
    for (const persistence of ["tab", "device"] as const) {
      const area = this.area(persistence);
      try {
        area?.removeItem(this.key);
        area?.removeItem(damagedKey(this.mode));
      } catch {
        // Storage is blocked, so nothing was saved there.
      }
    }
    this.publish({
      state: emptyState(),
      persistence: this.usual,
      saveFailed: false,
      damaged: null,
    });
  };

  dismissDamaged = (): void => {
    const current = this.getSnapshot();
    try {
      this.area(current.persistence)?.removeItem(damagedKey(this.mode));
    } catch {
      // Storage is blocked. Hiding the message is all we can do.
    }
    this.publish({ ...current, damaged: null });
  };

  /** Another tab changed the document. Read it again. */
  refresh = (): void => {
    this.publish(this.read());
  };
}
