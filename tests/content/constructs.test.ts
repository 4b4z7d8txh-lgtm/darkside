import { describe, expect, it } from "vitest";
import { constructs, instrumentFindings, type ConstructText } from "@/content/en-GB/constructs";
import { LEVELS } from "@/lib/instruments/interpret";
import { getInstruments, getReferences } from "@/lib/instruments/registry";

const all = Object.entries(constructs) as [string, ConstructText][];
const references = getReferences();

/** Every sentence a person can read about a scale. */
const sentences = all.flatMap(([id, text]) => [
  [id, text.summary] as const,
  ...LEVELS.flatMap((level) => Object.values(text.levels[level]).map((line) => [id, line] as const)),
  ...text.findings.map((finding) => [id, finding.text] as const),
  ...text.questions.map((question) => [id, question] as const),
]);

describe("interpretation text", () => {
  it("covers every scale at all three levels", () => {
    for (const instrument of getInstruments()) {
      for (const { construct } of instrument.subscales) {
        expect(Object.keys(constructs)).toContain(construct);
      }
    }
    for (const [, text] of all) {
      for (const level of LEVELS) {
        const { daily, upside, risk } = text.levels[level];
        for (const line of [daily, upside, risk]) expect(line.length).toBeGreaterThan(15);
      }
      expect(text.questions.length).toBeGreaterThan(0);
    }
  });

  it("names a known source for every research finding", () => {
    const findings = [
      ...all.flatMap(([, text]) => text.findings),
      ...Object.values(instrumentFindings).flat(),
    ];
    expect(findings.length).toBeGreaterThan(15);
    for (const finding of findings) expect(references).toHaveProperty(finding.source);
  });

  it("never labels the reader", () => {
    const label =
      /\b(psychopaths?|narcissists?|sadists?|machiavellians?|abusers?|evil|toxic|disorder(ed)?|you are an? )\b/i;
    for (const [id, line] of sentences) expect(`${id}: ${line}`).not.toMatch(label);
  });

  it("uses typographic quotes", () => {
    for (const [id, line] of sentences) expect(`${id}: ${line}`).not.toMatch(/['"]/);
  });
});
