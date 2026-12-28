import { globSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getReferences } from "@/lib/instruments/registry";

const read = (pattern: string) =>
  globSync(pattern)
    .map((file) => readFileSync(file, "utf8"))
    .join("\n");
const app = read("src/**/*.{ts,tsx}") + read("data/{instruments,norm-sources}/**/*.json");
const research = read("docs/instrument-research.md");

describe("list of sources", () => {
  const references = Object.entries(getReferences());

  it("holds nothing on the methods page that the app never cites", () => {
    const listed = references.filter(([, reference]) => !reference.scope).map(([id]) => id);
    expect(listed.length).toBeGreaterThan(50);
    expect(listed.filter((id) => !app.includes(`"${id}"`))).toEqual([]);
  });

  it("keeps the sources of the research notes in those notes", () => {
    const notes = references.filter(([, reference]) => reference.scope === "research-notes");
    const missing = notes.filter(([, { authors, year }]) => {
      const surname = authors.split(",")[0] ?? "";
      return !(research.includes(surname) && research.includes(String(year)));
    });
    expect(missing.map(([id]) => id)).toEqual([]);
  });
});
