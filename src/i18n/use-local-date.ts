import { useLocale } from "next-intl";
import { useCallback } from "react";

type DateLength = "long" | "medium" | "short" | "day";

/**
 * Dates in the reader's own time zone. The server doesn't know that zone, so only use this in
 * parts of the page that wait for the browser's saved data. "day" leaves out the year.
 */
export function useLocalDate(): (iso: string, length?: DateLength) => string {
  const locale = useLocale();
  return useCallback(
    (iso, length = "long") =>
      new Intl.DateTimeFormat(
        locale,
        length === "day" ? { day: "numeric", month: "short" } : { dateStyle: length },
      ).format(new Date(iso)),
    [locale],
  );
}
