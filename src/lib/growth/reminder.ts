/** Letters that have a meaning in calendar files need a backslash (RFC 5545, section 3.3.11). */
const escapeText = (text: string) =>
  text.replace(/\\/g, "\\\\").replace(/([;,])/g, "\\$1").replace(/\r?\n/g, "\\n");

const two = (value: number) => String(value).padStart(2, "0");
const day = (date: Date) =>
  `${date.getFullYear()}${two(date.getMonth() + 1)}${two(date.getDate())}`;

/**
 * A weekly event for the person's own calendar, from a week after `start`. The time has no time
 * zone, so it stays at the same hour wherever they are. The title should give nothing away,
 * because other people may see the calendar.
 */
export function weeklyReminder(title: string, start: Date, uid: string, hour = 19): string {
  const first = new Date(start);
  first.setDate(first.getDate() + 7);
  const stamp = start.toISOString().replace(/[-:]|\.\d{3}/g, "");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Weekly check-in//EN",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${day(first)}T${two(hour)}0000`,
    "DURATION:PT10M",
    "RRULE:FREQ=WEEKLY",
    `SUMMARY:${escapeText(title)}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
