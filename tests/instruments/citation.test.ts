import { describe, expect, it } from "vitest";
import { shortCitation, surnames } from "@/lib/instruments/citation";
import { getCitations, getReferences } from "@/lib/instruments/registry";

describe("short citations", () => {
  it.each([
    ["Soto, C. J.", "Soto, 2020"],
    ["Vize, C. E., & Lynam, D. R.", "Vize & Lynam, 2020"],
    ["Moshagen, M., Hilbig, B. E., & Zettler, I.", "Moshagen et al., 2020"],
    ["Teding van Berkhout, E., & Malouff, J. M.", "Teding van Berkhout & Malouff, 2020"],
    ["Castro, Á., Barrada, J. R., & Fernández-del-Río, E.", "Castro et al., 2020"],
  ])("%s", (authors, expected) => {
    expect(shortCitation({ authors, year: 2020 })).toBe(expected);
  });

  it("copes with hyphenated initials", () => {
    expect(surnames("Van der Henst, J.-B., & Rossetti, Y.")).toEqual(["Van der Henst", "Rossetti"]);
  });

  it("gives every source a readable, unique citation", () => {
    const citations = Object.values(getCitations());
    for (const text of citations) expect(text).toMatch(/^\p{Lu}.+, \d{4}$/u);
    expect(new Set(citations).size).toBe(citations.length);
  });

  it("can point to every source", () => {
    for (const reference of Object.values(getReferences())) {
      expect(reference.doi ?? reference.url).toBeTruthy();
    }
  });
});
