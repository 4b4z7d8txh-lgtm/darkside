import { describe, expect, it } from "vitest";
import { countSaved, emptyState, hasPersonalData, type StoreState } from "@/lib/store/schema";
import { loadFile, readFile, toFile } from "@/lib/store/transfer";

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const at = "2026-03-01T20:15:00.000Z";
const NOW = new Date(2026, 2, 5, 9, 30);

const full: StoreState = {
  ...emptyState(),
  consent: { version: 1, acceptedAt: at },
  settings: { region: "ie" },
  results: [
    {
      id: id(1),
      instrumentId: "sd3",
      instrumentVersion: "1.0.0",
      completedAt: at,
      scores: [{ subscaleId: "machiavellianism", raw: 3.1, answered: 9, total: 9 }],
      quality: {
        flags: [],
        secondsPerItem: 5,
        attentionMissed: 0,
        attentionTotal: 1,
        skipped: 0,
      },
      supportTopics: [],
    },
  ],
  growth: {
    ...emptyState().growth,
    done: [
      { id: id(2), exercise: "ask-directly", at },
      { id: id(3), exercise: "ask-directly", at },
    ],
    entries: [
      {
        id: id(4),
        createdAt: at,
        editedAt: null,
        exercise: null,
        title: "Free writing",
        parts: [{ label: "", text: "Line one\nLine “two” – 日本語 🙂" }],
      },
    ],
    unsaved: { "check-in": { note: "half a thought" } },
  },
};

describe("saved file", () => {
  it("is named after the local day", () => {
    expect(toFile(full, "live", NOW).name).toBe("mirror-2026-03-05.json");
  });

  it("brings everything back exactly", () => {
    const read = readFile(toFile(full, "live", NOW).text, "live");
    expect(read).toMatchObject({ ok: true, file: { exportedAt: NOW.toISOString() } });
    if (!read.ok) throw new Error(read.problem);
    expect(loadFile(read.file)(emptyState())).toEqual(full);
  });

  it("replaces what was there but keeps an agreement given in this browser", () => {
    const here = { ...full, consent: { version: 2, acceptedAt: "2026-04-01T08:00:00.000Z" } };
    const read = readFile(toFile({ ...emptyState(), consent: full.consent }, "live", NOW).text, "live");
    if (!read.ok) throw new Error(read.problem);
    const after = loadFile(read.file)(here);
    expect(after.consent).toEqual(here.consent);
    expect(hasPersonalData(after)).toBe(false);
  });

  const good = JSON.parse(toFile(full, "live", NOW).text) as Record<string, unknown>;
  it.each([
    ["not-mirror", "hello"],
    ["not-mirror", JSON.stringify({ results: [] })],
    ["not-mirror", JSON.stringify({ ...good, app: "other" })],
    ["newer", JSON.stringify({ ...good, format: 2 })],
    ["other-mode", toFile(full, "demo", NOW).text],
    ["damaged", JSON.stringify({ ...good, data: { ...full, results: "none" } })],
  ])("answers %s for a file it can't use", (problem, text) => {
    expect(readFile(text, "live")).toEqual({ ok: false, problem });
  });
});

describe("what a person has saved", () => {
  it("counts each kind and leaves out empty ones", () => {
    expect(countSaved(full)).toEqual([
      ["results", 1],
      ["done", 1],
      ["entries", 1],
      ["unsaved", 1],
    ]);
  });

  it("doesn't count an agreement or a country as something to miss", () => {
    const settings = { ...emptyState(), consent: full.consent, settings: full.settings };
    expect(hasPersonalData(settings)).toBe(false);
  });
});
