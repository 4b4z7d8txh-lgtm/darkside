import { useState } from "react";

/** Puts text on the clipboard. Some browsers refuse, so the page has to say how it went. */
export function useCopy() {
  const [outcome, setOutcome] = useState<"copied" | "failed" | null>(null);
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setOutcome("copied");
    } catch {
      setOutcome("failed");
    }
  };
  return { copy, outcome };
}
