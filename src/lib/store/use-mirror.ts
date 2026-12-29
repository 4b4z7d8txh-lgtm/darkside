"use client";

import { useSyncExternalStore } from "react";
import type { Mode } from "@/lib/instruments/schema";
import { BrowserStore, storeKey, type StoreSnapshot } from "./browser-store";
import type { StoreState } from "./schema";

const MODE_KEY = "mirror:mode";

const areas = () => ({ device: window.localStorage, tab: window.sessionStorage });
const stores: Record<Mode, BrowserStore> = {
  live: new BrowserStore("live", areas),
  demo: new BrowserStore("demo", areas),
};

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    for (const mode of ["live", "demo"] as const) {
      // A null key means another tab cleared everything.
      if (event.key === null || event.key === storeKey(mode)) stores[mode].refresh();
    }
  });
}

/* Demo mode belongs to one tab, so it can never follow someone into a real visit. */
let currentMode: Mode | null = null;
const modeListeners = new Set<() => void>();

function readMode(): Mode {
  if (currentMode === null) {
    try {
      currentMode = window.sessionStorage.getItem(MODE_KEY) === "demo" ? "demo" : "live";
    } catch {
      currentMode = "live";
    }
  }
  return currentMode;
}

function setMode(mode: Mode): void {
  currentMode = mode;
  try {
    if (mode === "demo") window.sessionStorage.setItem(MODE_KEY, "demo");
    else window.sessionStorage.removeItem(MODE_KEY);
  } catch {
    // Without storage the choice lasts until the page is reloaded.
  }
  for (const listener of modeListeners) listener();
}

function subscribeMode(listener: () => void) {
  modeListeners.add(listener);
  return () => modeListeners.delete(listener);
}

/** null until the browser has taken over from the server-rendered page. */
export function useMode(): Mode | null {
  return useSyncExternalStore<Mode | null>(subscribeMode, readMode, () => null);
}

const never = () => () => {};
const nothing = () => null;

export type MirrorHandle =
  | { ready: false; mode: null; snapshot: null; store: null }
  | { ready: true; mode: Mode; snapshot: StoreSnapshot; store: BrowserStore };

/** The person's data for the current mode. Not ready on the server or during hydration. */
export function useMirror(): MirrorHandle {
  const mode = useMode();
  const store = mode ? stores[mode] : null;
  const snapshot = useSyncExternalStore<StoreSnapshot | null>(
    store?.subscribe ?? never,
    store?.getSnapshot ?? nothing,
    nothing,
  );
  if (!mode || !store || !snapshot) {
    return { ready: false, mode: null, snapshot: null, store: null };
  }
  return { ready: true, mode, snapshot, store };
}

export function getStore(mode: Mode): BrowserStore {
  return stores[mode];
}

/** Switch this tab to the demo. Its data goes away when the tab closes. */
export function startDemo(sample: StoreState): void {
  stores.demo.clear();
  stores.demo.update(() => sample);
  setMode("demo");
}

/** Back to the real app. Nothing from the demo stays behind. */
export function leaveDemo(): void {
  stores.demo.clear();
  setMode("live");
}

/**
 * Remove everything this app has saved in the browser. Inside the demo only the sample data
 * goes, so trying the button can't cost anyone their own.
 */
export function deleteEverything(mode: Mode): void {
  stores.demo.clear();
  if (mode === "live") stores.live.clear();
}
