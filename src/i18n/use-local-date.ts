import { useLocale } from "next-intl";
import { useCallback } from "react";

/**
 * Dates in the reader's own time zone. The server doesn't know that zone, so only use this in
 * parts of the page that wait for the browser's saved data.
 */
export function useLocalDate(): (iso: string, style?: "long" | "medium" | "short") => string {
  const locale = useLocale();
  return useCallback(
    (iso, style = "long") =>
      new Intl.DateTimeFormat(locale, { dateStyle: style }).format(new Date(iso)),
    [locale],
  );
}
