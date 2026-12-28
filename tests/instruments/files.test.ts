import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { liveBlockReasons } from "@/lib/instruments/gate";
import { getInstruments, getReferences, summarise } from "@/lib/instruments/registry";
import { INVENTED, PLACEHOLDER } from "@/lib/instruments/schema";

const all = getInstruments();
const live = all.filter((instrument) => instrument.mode === "live");
const references = getReferences();

describe("questionnaire files", () => {
  it("loads every file in the data folder", () => {
    const folder = path.join(process.cwd(), "data", "instruments");
    const files = [
      ...readdirSync(folder).filter((name) => name.endsWith(".json")),
      ...readdirSync(path.join(folder, "demo")),
    ];
    expect(all.map((instrument) => `${instrument.id}.json`).sort()).toEqual(files.sort());
  });

  it.each(live.map((instrument) => [instrument.id, instrument] as const))(
    "%s has a citation, a licence note and real references",
    (_id, instrument) => {
      expect(instrument.citation).toBeTruthy();
      expect(instrument.licence.note.length).toBeGreaterThan(20);
      expect(instrument.itemTextSource.sources.length).toBeGreaterThan(0);

      const used = [
        instrument.citation,
        ...instrument.itemTextSource.sources,
        instrument.instructionsSource,
        instrument.responseScale.source,
        instrument.scoring.source,
        instrument.quality.source,
        ...instrument.norms.map((norm) => norm.source),
        ...instrument.retest.map((retest) => retest.source),
        ...instrument.limitSources,
      ].filter((id) => id !== "own-wording");
      for (const id of used) expect(references, `missing reference ${id}`).toHaveProperty(id as string);
    },
  );

  it("keeps invented norms out of live questionnaires", () => {
    for (const instrument of live) {
      expect(instrument.norms.some((norm) => norm.source === INVENTED)).toBe(false);
    }
  });

  it("labels every demo statement as a demo", () => {
    for (const instrument of all.filter((i) => i.mode === "demo")) {
      for (const item of instrument.items) expect(item.text).toMatch(/^Demo: /);
    }
  });

  it("has no repeated statements inside one questionnaire", () => {
    for (const instrument of all) {
      const texts = instrument.items
        .map((item) => item.text.toLowerCase())
        .filter((text) => text !== PLACEHOLDER.toLowerCase());
      expect(new Set(texts).size, instrument.id).toBe(texts.length);
    }
  });

  it("never puts question text into a summary", () => {
    for (const instrument of all) {
      const summary = JSON.stringify(summarise(instrument));
      for (const item of instrument.items) expect(summary).not.toContain(item.text);
    }
  });

  it("keeps the placeholder word out of every file that can run live", () => {
    const folder = path.join(process.cwd(), "data", "instruments");
    for (const instrument of live) {
      const text = readFileSync(path.join(folder, `${instrument.id}.json`), "utf8");
      if (text.includes(PLACEHOLDER)) {
        expect(liveBlockReasons(instrument)).toContain("placeholder-text");
      }
    }
  });
});
