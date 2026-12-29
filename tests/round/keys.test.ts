import { describe, expect, it } from "vitest";
import { KEY_PATTERN, readCode } from "@/lib/round/codes";
import { hashKey, newCode, newKey } from "@/lib/round/keys";
import { Limiter } from "@/lib/round/limiter";

describe("keys", () => {
  it("are long, random and safe in a link", () => {
    const keys = Array.from({ length: 200 }, newKey);
    expect(new Set(keys).size).toBe(200);
    for (const key of keys) expect(key).toMatch(KEY_PATTERN);
  });

  it("are stored as SHA-256", () => {
    // The published test value for "abc" (FIPS 180-4).
    expect(hashKey("abc")).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  });
});

describe("codes to take answers back", () => {
  it("come in four groups without letters that look alike", () => {
    for (const code of Array.from({ length: 200 }, newCode)) {
      expect(code).toMatch(/^[0-9A-HJKMNP-TV-Z]{4}(-[0-9A-HJKMNP-TV-Z]{4}){3}$/);
      expect(readCode(code)).toBe(code);
    }
  });

  it("can be typed carelessly", () => {
    expect(readCode(" 7k2m xq94 dotr 5hbv ")).toBe("7K2M-XQ94-D0TR-5HBV");
    expect(readCode("iloo-iloo-iloo-iloo")).toBe("1100-1100-1100-1100");
  });

  it("are refused when they can't be one", () => {
    for (const wrong of ["", "7K2M", "7K2M-XQ94-D0TR-5HBU", "7K2M-XQ94-D0TR-5HBVV", "%"]) {
      expect(readCode(wrong)).toBeNull();
    }
  });
});

describe("the limiter", () => {
  const rules = { windowMs: 1000, perClient: 2, overall: 3 };

  it("stops one client without stopping the others", () => {
    const limiter = new Limiter(rules);
    expect([1, 2, 3].map(() => limiter.allow("a", 5000))).toEqual([true, true, false]);
    expect(limiter.allow("b", 5000)).toBe(true);
  });

  it("has a ceiling for everyone together", () => {
    const limiter = new Limiter(rules);
    expect(["a", "b", "c", "d"].map((name) => limiter.allow(name, 5000))).toEqual([
      true,
      true,
      true,
      false,
    ]);
  });

  it("starts over in the next window", () => {
    const limiter = new Limiter(rules);
    for (const _ of [1, 2, 3]) limiter.allow("a", 5000);
    expect(limiter.allow("a", 5999)).toBe(false);
    expect(limiter.allow("a", 6000)).toBe(true);
  });
});
