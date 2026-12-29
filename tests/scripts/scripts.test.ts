import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getInstruments } from "@/lib/instruments/registry";
import { citationsPage } from "../../scripts/lib/citations";
import { readPaper } from "../../scripts/lib/wording";

describe("docs/CITATIONS.md", () => {
  it("is up to date (npm run docs:citations)", () => {
    expect(readFileSync("docs/CITATIONS.md", "utf8")).toBe(citationsPage());
  });

  it("names every questionnaire", () => {
    const page = citationsPage();
    for (const { mode, name } of getInstruments()) {
      if (mode === "live") expect(page).toContain(`“${name}”`);
    }
    expect(page).not.toContain("undefined");
  });
});

describe("comparing statements with a paper", () => {
  const paper = readPaper("12. It’s wise to keep a se-\ncret list (R)   13. I'll say “anything” to\nget it");

  it("ignores line breaks, hyphens, quotation marks and capitals", () => {
    expect(paper.has("It's wise to keep a secret list.")).toBe(true);
    expect(paper.has("I’ll say anything to get it")).toBe(true);
  });

  it("shows where a statement starts to differ", () => {
    expect(paper.has("It’s wise to keep a secret diary.")).toBe(false);
    expect(paper.startOf("It’s wise to keep a secret diary.")).toBe("It’s wise to keep a secret");
    expect(paper.startOf("Nobody wrote this.")).toBe("");
  });
});
