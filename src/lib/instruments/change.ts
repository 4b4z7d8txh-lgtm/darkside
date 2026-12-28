import { standardError, Z95 } from "./stats";

export interface ChangeReading {
  difference: number;
  /** Smallest difference that measurement error alone would rarely produce. */
  threshold: number;
  direction: "up" | "down" | "none";
  /** False means the difference is small enough to be noise. */
  beyondError: boolean;
}

/**
 * Reliable change (Jacobson & Truax, 1991): compare the difference between two scores with
 * the error you would expect if nothing had changed.
 */
export function readChange(
  before: number,
  after: number,
  sd: number,
  reliability: number,
): ChangeReading {
  const difference = after - before;
  const threshold = Z95 * Math.SQRT2 * standardError(sd, reliability);
  const beyondError = Math.abs(difference) > threshold;
  return {
    difference,
    threshold,
    direction: difference === 0 ? "none" : difference > 0 ? "up" : "down",
    beyondError,
  };
}
