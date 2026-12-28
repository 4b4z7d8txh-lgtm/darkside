"use client";

import { useFormatter } from "next-intl";

/** Writes a score with a fixed number of decimals, so scores line up and compare easily. */
export function useScoreNumber() {
  const format = useFormatter();
  return (value: number, digits: number) =>
    format.number(value, { minimumFractionDigits: digits, maximumFractionDigits: digits });
}
