import { describe, expect, it } from "vitest";
import { safeNext } from "@/lib/next-path";

describe("where to go after agreeing to the terms", () => {
  it.each([
    "/assess",
    "/assess/d16",
    "/growth",
    "/growth/check-in",
    "/growth/repair/full-apology",
    "/growth/journal?prompt=sorry-for",
    "/360",
  ])("returns to %s", (path) => {
    expect(safeNext(path)).toBe(path);
  });

  it.each([
    undefined,
    "",
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "/assess/../x",
    "/growth/journal?next=https://evil.example",
    "/growthx",
    "/360/x",
    ["/assess"],
  ])("ignores %j", (value) => {
    expect(safeNext(value)).toBe("/assess");
  });
});
