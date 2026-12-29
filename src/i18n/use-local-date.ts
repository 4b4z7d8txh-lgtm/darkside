import { useLocale } from "next-intl";
import { useCallback } from "react";

type DateLength = "long" | "medium" | "short" | "day" | "minute";

const FORMATS: Record<DateLength, Intl.DateTimeFormatOptions> = {
  long: { dateStyle: "long" },
  medium: { dateStyle: "medium" },
  short: { dateStyle: "short" },
  day: { day: "numeric", month: "short" },
  minute: { dateStyle: "long", timeStyle: "short" },
};

/**
 * Dates in the reader's own time zone. The server doesn't know that zone, so only use this in
 * parts of the page that wait for the browser's saved data. "day" leaves out the year, "minute"
 * adds the time.
 */
export function useLocalDate(): (iso: string, length?: DateLength) => string {
  const locale = useLocale();
  return useCallback(
    (iso, length = "long") => new Intl.DateTimeFormat(locale, FORMATS[length]).format(new Date(iso)),
    [locale],
  );
}

/** Names each of these moments by its day, and adds the time where two of them share a day. */
export function useDayNames(moments: string[]): (iso: string) => string {
  const localDate = useLocalDate();
  const days = moments.map((iso) => localDate(iso));
  return (iso) => {
    const day = localDate(iso);
    return days.filter((other) => other === day).length > 1 ? localDate(iso, "minute") : day;
  };
}
