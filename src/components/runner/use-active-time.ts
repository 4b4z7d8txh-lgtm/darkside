import { useCallback, useEffect, useRef } from "react";

/** A longer pause than this means someone put the page down, not that they were reading. */
const LONGEST_PAUSE_MS = 30_000;

/**
 * Milliseconds of attention since the last call. Long pauses are capped, so a coffee break
 * can't hide a run of very fast answers.
 */
export function useActiveTime(): () => number {
  const last = useRef<number | null>(null);
  useEffect(() => {
    last.current = performance.now();
  }, []);
  return useCallback(() => {
    const now = performance.now();
    const elapsed = last.current === null ? 0 : Math.min(now - last.current, LONGEST_PAUSE_MS);
    last.current = now;
    return elapsed;
  }, []);
}
