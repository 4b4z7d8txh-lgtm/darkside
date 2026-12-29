import { describe, expect, it } from "vitest";
import { canRun } from "@/lib/instruments/gate";
import { getInstrument, getReferences } from "@/lib/instruments/registry";
import { instrumentSchema, PLACEHOLDER, type InstrumentFile } from "@/lib/instruments/schema";
import { scoreInstrument } from "@/lib/instruments/scoring";
import { getObserverForm } from "@/lib/round/form";
import { formId, observerForm } from "@/lib/round/observer-form";

function required<T>(value: T | null | undefined): T {
  if (value === null || value === undefined) throw new Error("Missing in the test data.");
  return value;
}

const original: InstrumentFile = required(getInstrument("ipip-impact"));
const form = required(getObserverForm());

/** The only change allowed: “I” and its forms become “this person” and “they”. */
function aboutSomeoneElse(statement: string): string {
  const match = required(/^I (\w+)(.*)$/.exec(statement));
  const verb = required(match[1]);
  const irregular: Record<string, string> = { am: "is", have: "has", try: "tries" };
  const rest = required(match[2])
    .replace(" I am ", " they are ")
    .replace(" my ", " their ")
    .replace(" myself", " themselves");
  return `This person ${irregular[verb] ?? `${verb}s`}${rest}`;
}

describe("the form for observers", () => {
  it("only turns “I” into “this person”", () => {
    for (const item of original.items) {
      expect(item.observerText).toBe(aboutSomeoneElse(item.text));
      expect(item.observerText).not.toMatch(/\b(I|me|my|myself)\b/);
    }
  });

  it("keeps the statements, reverse keys, answer scale and scales of the original", () => {
    expect(form.items.map(({ id, reverse }) => ({ id, reverse }))).toEqual(
      original.items.map(({ id, reverse }) => ({ id, reverse })),
    );
    expect(form.subscales).toEqual(original.subscales);
    expect(form.responseScale).toEqual(original.responseScale);
    expect(form.items.map((item) => item.text)).toEqual(
      original.items.map((item) => item.observerText),
    );
  });

  it("scores like the original", () => {
    const answers = Object.fromEntries(original.items.map((item, i) => [item.id, (i % 5) + 1]));
    expect(scoreInstrument(form, answers, "live")).toEqual(
      scoreInstrument(original, answers, "live"),
    );
  });

  it("has no checks or triggers that belong to the self-report", () => {
    expect(form.attentionChecks).toEqual([]);
    expect(form.supportTriggers).toEqual([]);
    expect(form.instructions).not.toBe(original.instructions);
  });

  it("names a study that supports the method", () => {
    expect(getReferences()).toHaveProperty(required(original.observer).method);
  });

  it("can't run live with a placeholder in it", () => {
    const items = original.items.map((item, i) =>
      i === 7 ? { ...item, observerText: PLACEHOLDER } : item,
    );
    const broken = required(observerForm({ ...original, items }));
    expect(canRun(broken, "live")).toBe(false);
    expect(() => scoreInstrument(broken, {}, "live")).toThrow(/placeholder-text/);
  });

  it("needs a version of every statement", () => {
    const [first, ...others] = original.items;
    const { observerText: _text, ...bare } = required(first);
    expect(instrumentSchema.safeParse({ ...original, items: [bare, ...others] }).success).toBe(
      false,
    );
    expect(observerForm(required(getInstrument("sd3")))).toBeNull();
  });

  it("is named after the questionnaire and its version", () => {
    expect(formId(form)).toBe(`ipip-impact@${original.version}`);
  });
});
