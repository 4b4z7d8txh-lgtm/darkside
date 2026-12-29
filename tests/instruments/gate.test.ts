import { describe, expect, it } from "vitest";
import {
  assertLiveReady,
  canRun,
  closedBecauseOf,
  InstrumentBlockedError,
  liveBlockReasons,
} from "@/lib/instruments/gate";
import { getInstruments, getRunnableInstrument } from "@/lib/instruments/registry";
import { PLACEHOLDER } from "@/lib/instruments/schema";
import { scoreInstrument } from "@/lib/instruments/scoring";
import { answerAll, loadInstrument } from "../support/instruments";

describe("live gate", () => {
  it("blocks a questionnaire as soon as one item is a placeholder", () => {
    const sd3 = structuredClone(loadInstrument("sd3"));
    expect(liveBlockReasons(sd3)).toEqual([]);

    sd3.items[4]!.text = PLACEHOLDER;
    expect(liveBlockReasons(sd3)).toEqual(["placeholder-text"]);
    expect(() => assertLiveReady(sd3)).toThrow(InstrumentBlockedError);
    expect(() => scoreInstrument(sd3, answerAll(sd3, 3), "live")).toThrow(InstrumentBlockedError);
  });

  it("blocks a placeholder hidden inside longer text", () => {
    const sd3 = structuredClone(loadInstrument("sd3"));
    sd3.items[0]!.text = `Item 1 (${PLACEHOLDER})`;
    expect(liveBlockReasons(sd3)).toContain("placeholder-text");
  });

  it("blocks unverified text, missing citations and missing licence notes", () => {
    const sd3 = structuredClone(loadInstrument("sd3"));
    sd3.itemTextSource.status = "incomplete";
    sd3.citation = null;
    sd3.licence.note = "  ";
    expect(liveBlockReasons(sd3)).toEqual(["text-not-verified", "no-citation", "no-licence-note"]);
  });

  it("closes a questionnaire that may not be used, and says so before anything else", () => {
    const sd3 = structuredClone(loadInstrument("sd3"));
    sd3.licence.status = "no-permission";
    expect(liveBlockReasons(sd3)).toEqual(["no-permission"]);
    expect(canRun(sd3, "live")).toBe(false);
    expect(() => scoreInstrument(sd3, answerAll(sd3, 3), "live")).toThrow(InstrumentBlockedError);

    sd3.items[0]!.text = PLACEHOLDER;
    expect(closedBecauseOf(liveBlockReasons(sd3))).toBe("permission");
    expect(closedBecauseOf(liveBlockReasons(loadInstrument("d35")))).toBe("wording");
  });

  it("never lets a demo questionnaire run live, or a live one run in the demo", () => {
    for (const instrument of getInstruments()) {
      if (instrument.mode === "demo") {
        expect(canRun(instrument, "live")).toBe(false);
        expect(canRun(instrument, "demo")).toBe(true);
        expect(() => scoreInstrument(instrument, {}, "live")).toThrow(InstrumentBlockedError);
      } else {
        expect(canRun(instrument, "demo")).toBe(false);
        expect(() => scoreInstrument(instrument, {}, "demo")).toThrow(InstrumentBlockedError);
      }
    }
  });

  it("hands out question text only for questionnaires that may run", () => {
    expect(getRunnableInstrument("sd3", "live")?.items).toHaveLength(27);
    expect(getRunnableInstrument("d35", "live")).toBeUndefined();
    expect(getRunnableInstrument("d35", "demo")).toBeUndefined();
    expect(getRunnableInstrument("demo-traits", "live")).toBeUndefined();
    expect(getRunnableInstrument("nope", "live")).toBeUndefined();
  });

  it("finds no placeholder in anything that runs live", () => {
    const runnable = getInstruments().filter((instrument) => canRun(instrument, "live"));
    expect(runnable.map((i) => i.id)).toEqual(["d16", "d70", "sd4", "sd3", "ipip-impact", "meos-sf", "ecq", "mini-ipip"]);
    for (const instrument of runnable) {
      for (const item of instrument.items) expect(item.text).not.toContain(PLACEHOLDER);
    }
  });
});
