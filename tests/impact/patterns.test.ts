import { describe, expect, it } from "vitest";
import { constructs } from "@/content/en-GB/constructs";
import { patterns, scaleNotes } from "@/content/en-GB/impact";
import {
  CORE,
  directionOf,
  feedsImpact,
  HELPFUL_SCALES,
  latestScores,
  PATTERN_SCALES,
  PATTERNS,
  strengths,
  suggestNext,
} from "@/lib/impact/patterns";
import { canRun } from "@/lib/instruments/gate";
import { getInstruments, getReferences, summarise } from "@/lib/instruments/registry";
import type { Result } from "@/lib/store/schema";

const live = getInstruments()
  .filter((instrument) => canRun(instrument, "live"))
  .map(summarise);
const byId = (id: string) => live.find((instrument) => instrument.id === id)!;

/** A saved result with one raw score per scale, in the order of the data file. */
function result(
  instrumentId: string,
  day: string,
  raws: (number | null)[],
  version?: string,
): Result {
  const instrument = byId(instrumentId);
  return {
    id: `${instrumentId}-${day}`,
    instrumentId,
    instrumentVersion: version ?? instrument.version,
    completedAt: `${day}T09:00:00.000Z`,
    scores: instrument.subscales.map(({ id, itemCount }, i) => ({
      subscaleId: id,
      raw: raws[i] ?? null,
      answered: itemCount,
      total: itemCount,
    })),
    quality: { flags: [], secondsPerItem: 5, attentionMissed: 0, attentionTotal: 0, skipped: 0 },
    supportTopics: [],
  };
}

describe("which score is used", () => {
  it("takes the newest score for each scale, across questionnaires", () => {
    const latest = latestScores(
      [
        result("sd4", "2026-05-01", [3, 3, 2, 2]),
        result("sd3", "2026-06-01", [2, 2.5, 1.5]),
        result("sd4", "2026-01-01", [4, 4, 4, 4]),
      ],
      live,
    );
    expect(latest.get("machiavellianism")?.result.id).toBe("sd3-2026-06-01");
    expect(latest.get("machiavellianism")?.scale.raw).toBe(2);
    expect(latest.get("sadism")?.result.id).toBe("sd4-2026-05-01");
  });

  it("prefers a score with a comparison group over a newer one without", () => {
    const older = result("d16", "2026-01-01", [2]);
    const newer = result("d70", "2026-02-01", [3]);
    expect(latestScores([older, newer], live).get("dark-core")?.result.id).toBe("d16-2026-01-01");
    expect(latestScores([newer], live).get("dark-core")?.result.id).toBe("d70-2026-02-01");
  });

  it("leaves out unscored scales, older versions and unknown questionnaires", () => {
    const latest = latestScores(
      [
        result("sd4", "2026-01-01", [null, 3, 2, 2]),
        result("d16", "2026-01-01", [2], "0.9.0"),
        { ...result("ecq", "2026-01-01", [10, 10, 10, 10, 10]), instrumentId: "gone" },
      ],
      live,
    );
    expect([...latest.keys()].sort()).toEqual(["narcissism", "psychopathy", "sadism"]);
  });
});

describe("how a score relates to a pattern", () => {
  it.each([
    [["higher"], "higher", "toward"],
    [["typical", "higher"], "higher", "maybe-toward"],
    [["typical"], "higher", "typical"],
    [["lower", "typical"], "higher", "away"],
    [["lower"], "higher", "away"],
    [["lower"], "lower", "toward"],
    [["lower", "typical"], "lower", "maybe-toward"],
    [["higher"], "lower", "away"],
    [["lower", "typical", "higher"], "lower", "unsure"],
  ] as const)("reads %j against the %s end as %s", (possibleLevels, end, expected) => {
    expect(directionOf({ possibleLevels: [...possibleLevels] }, end)).toBe(expected);
  });

  it("says nothing either way without a comparison group", () => {
    expect(directionOf(null, "higher")).toBe("unsure");
  });
});

describe("strengths", () => {
  it("only lists helpful scales that can't be lower than typical", () => {
    // ECQ averages: 13.39, 15.95, 18.26, 14.53, 21.52. The first two scores are above them, the
    // rest far below.
    const latest = latestScores([result("ecq", "2026-01-01", [15, 18, 8, 6, 9])], live);
    expect(strengths(latest).map((score) => score.scale.construct)).toEqual([
      "wanting-to-help",
      "taking-their-view",
    ]);
    expect(strengths(new Map())).toEqual([]);
  });
});

describe("what to take next", () => {
  it("starts with the questionnaires that fill the most gaps", () => {
    expect(suggestNext(new Map(), live).map((instrument) => instrument.id)).toEqual([
      "ipip-impact",
      "sd4",
      "meos-sf",
      "ecq",
      "d16",
    ]);
  });

  it("can look at one pattern alone", () => {
    const spite = PATTERN_SCALES.spite.map((scale) => scale.construct);
    expect(suggestNext(new Map(), live, spite).map((i) => i.id)).toEqual(["sd4", "ipip-impact"]);
    const latest = latestScores([result("sd4", "2026-01-01", [3, 3, 3, 3])], live);
    expect(suggestNext(latest, live, spite).map((i) => i.id)).toEqual(["ipip-impact"]);
  });

  it("stops once every scale has a score", () => {
    const all = latestScores(
      [
        result("ipip-impact", "2026-01-01", [3, 3, 3, 3, 3]),
        result("sd4", "2026-01-01", [3, 3, 3, 3]),
        result("meos-sf", "2026-01-01", [12, 12, 12, 12, 12]),
        result("ecq", "2026-01-01", [12, 12, 12, 12, 12]),
      ],
      live,
    );
    expect(suggestNext(all, live).map((instrument) => instrument.id)).toEqual(["d16"]);
    const complete = latestScores([result("d70", "2026-01-01", [2])], live);
    for (const [construct, score] of all) complete.set(construct, score);
    expect(suggestNext(complete, live)).toEqual([]);
  });

  it("knows which questionnaires the page draws on", () => {
    expect(live.filter(feedsImpact).map((instrument) => instrument.id)).toEqual([
      "d16",
      "d70",
      "sd4",
      "sd3",
      "ipip-impact",
      "meos-sf",
      "ecq",
    ]);
  });
});

describe("the content of the page", () => {
  const text = PATTERNS.flatMap((id) => {
    const { summary, looksLike, lands, findings, questions } = patterns[id];
    return [summary, lands, ...looksLike, ...questions, ...findings.map((f) => f.text)];
  });

  it("only maps scales we have text and a questionnaire for", () => {
    const measured = new Set(live.flatMap((i) => i.subscales.map((s) => s.construct)));
    const mapped = [
      CORE.construct,
      ...HELPFUL_SCALES,
      ...Object.keys(scaleNotes),
      ...Object.values(PATTERN_SCALES).flatMap((scales) => scales.map((s) => s.construct)),
    ];
    for (const construct of mapped) {
      expect(constructs).toHaveProperty(construct);
      expect(measured).toContain(construct);
    }
  });

  it("cites a known source for every pattern", () => {
    for (const id of PATTERNS) {
      expect(patterns[id].findings.length).toBeGreaterThan(0);
      for (const finding of patterns[id].findings) {
        expect(getReferences()).toHaveProperty(finding.source);
      }
    }
  });

  it("describes behaviour and never labels the reader", () => {
    const label =
      /\b(psychopaths?|narcissists?|sadists?|manipulators?|abusers?|evil|toxic|you are an? )\b/i;
    for (const line of text) {
      expect(line).not.toMatch(label);
      expect(line).not.toMatch(/['"]/);
    }
  });
});
