import { describe, expect, it } from "vitest";
import {
  checkInFinding,
  exercises,
  experimentFinding,
  growthFindings,
  journalFinding,
  modules,
} from "@/content/en-GB/growth";
import { MODULES, PATTERN_EXERCISE } from "@/lib/growth/modules";
import { getReferences } from "@/lib/instruments/registry";

const allModules = Object.entries(modules);
const allExercises = Object.entries(exercises);
const findings = [
  ...allModules.flatMap(([, text]) => text.findings),
  ...allExercises.flatMap(([, text]) => text.findings),
  ...growthFindings,
  checkInFinding,
  experimentFinding,
  journalFinding,
];

/** Every sentence a person can read in the program. */
const sentences = [
  ...allModules.flatMap(([id, text]) =>
    [
      text.title,
      text.summary,
      text.certainty,
      text.safety ?? "",
      text.habit,
      ...text.prompts.map((prompt) => prompt.text),
    ].map((line) => `${id}: ${line}`),
  ),
  ...allExercises.flatMap(([id, text]) =>
    [
      text.title,
      text.intro,
      text.caution ?? "",
      ...text.steps.flatMap((step) => [step.text, step.write?.label ?? ""]),
    ].map((line) => `${id}: ${line}`),
  ),
  ...findings.map((finding) => `${finding.source}: ${finding.text}`),
];

describe("growth program text", () => {
  it("covers every module and exercise, and nothing else", () => {
    expect(Object.keys(modules).sort()).toEqual(MODULES.map((module) => module.id).sort());
    expect(Object.keys(exercises).sort()).toEqual(
      MODULES.flatMap((module) => module.exercises.map((exercise) => exercise.id)).sort(),
    );
    for (const id of Object.values(PATTERN_EXERCISE)) expect(exercises).toHaveProperty(id);
  });

  it("gives every module and exercise a known source, and says how sure we can be", () => {
    const references = getReferences();
    for (const [, text] of allModules) {
      expect(text.findings.length).toBeGreaterThan(0);
      expect(text.certainty.length).toBeGreaterThan(30);
    }
    for (const [, text] of allExercises) expect(text.findings.length).toBeGreaterThan(0);
    for (const finding of findings) expect(references).toHaveProperty(finding.source);
  });

  it("has ids that can be saved and don't clash", () => {
    const prompts = allModules.flatMap(([, text]) => text.prompts.map((prompt) => prompt.id));
    expect(new Set(prompts).size).toBe(prompts.length);
    for (const [, { steps }] of allExercises) {
      const fields = steps.flatMap((step) => (step.write ? [step.write.id] : []));
      expect(new Set(fields).size).toBe(fields.length);
      for (const field of fields) expect(field).toMatch(/^[a-z]+(-[a-z]+)*$/);
    }
  });

  it("warns about no-contact wherever someone might reach out after harm", () => {
    for (const text of [modules.repair, exercises["full-apology"], exercises["make-amends"]]) {
      expect(text.safety).toMatch(/asked you not to contact them/);
      expect(text.safety).toMatch(/afraid of you/);
    }
  });

  it("never labels or scolds the reader", () => {
    const label =
      /\b(psychopaths?|narcissists?|sadists?|abusers?|evil|toxic|disorder(ed)?|you are an? |shame on|you must|you should|fail(ed|ure)?|streaks?)\b/i;
    for (const line of sentences) expect(line).not.toMatch(label);
  });

  it("uses typographic quotes", () => {
    for (const line of sentences) expect(line).not.toMatch(/['"]/);
  });
});
