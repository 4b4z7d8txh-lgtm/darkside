import { describe, expect, it } from "vitest";
import { weeklyReminder } from "@/lib/growth/reminder";

describe("weekly reminder", () => {
  it("starts a week later, repeats weekly and gives nothing away", () => {
    const file = weeklyReminder("Weekly check-in", new Date("2026-12-28T10:30:00.000Z"), "abc");
    expect(file.split("\r\n")).toEqual([
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Weekly check-in//EN",
      "BEGIN:VEVENT",
      "UID:abc",
      "DTSTAMP:20261228T103000Z",
      "DTSTART:20270104T190000",
      "DURATION:PT10M",
      "RRULE:FREQ=WEEKLY",
      "SUMMARY:Weekly check-in",
      "END:VEVENT",
      "END:VCALENDAR",
      "",
    ]);
    expect(file).not.toMatch(/mirror/i);
  });

  it("escapes letters that calendars treat as code", () => {
    expect(weeklyReminder("Me, myself; I\\\nend", new Date(), "x")).toContain(
      "SUMMARY:Me\\, myself\\; I\\\\\\nend\r\n",
    );
  });
});
