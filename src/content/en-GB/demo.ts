import { CONSENT_VERSION, type Result, type StoreState } from "@/lib/store/schema";
import { exercises, modules } from "./growth";

/**
 * Four months in the life of someone who doesn't exist. Everything here is made up and meant to
 * look like it. The numbers fit the demo questionnaires in `data/instruments/demo`.
 */

const DAY = 86_400_000;
export const SAMPLE_RESULT = id(4);

function id(n: number): string {
  return `00000000-0000-4000-9000-${String(n).padStart(12, "0")}`;
}

export function sampleState(now: Date): StoreState {
  const daysAgo = (days: number) => new Date(now.getTime() - days * DAY).toISOString();

  const result = (
    n: number,
    days: number,
    instrumentId: string,
    /** Scale id, score (null when a statement was skipped) and number of statements. */
    scores: [string, number | null, number][],
    quality: Partial<Result["quality"]> = {},
  ): Result => ({
    id: id(n),
    instrumentId,
    instrumentVersion: "1.0.0",
    completedAt: daysAgo(days),
    scores: scores.map(([subscaleId, raw, total]) => ({
      subscaleId,
      raw,
      answered: raw === null ? total - 1 : total,
      total,
    })),
    quality: {
      flags: [],
      secondsPerItem: 6.2,
      attentionMissed: 0,
      attentionTotal: 1,
      skipped: 0,
      ...quality,
    },
    supportTopics: [],
  });

  const traits = (sums: [number, number, number | null, number]): [string, number | null, number][] =>
    (["machiavellianism", "narcissism", "psychopathy", "sadism"] as const).map((scale, i) => {
      const sum = sums[i] ?? null;
      return [scale, sum === null ? null : sum / 3, 3];
    });

  const habits = (
    perspective: 0 | 1 | 2 | null,
    emotions: 0 | 1 | 2 | null,
    repair: 0 | 1 | 2 | null,
    communication: 0 | 1 | 2 | null,
    values: 0 | 1 | 2 | null,
    compassion: 0 | 1 | 2 | null,
  ) => ({
    perspective,
    emotions,
    repair,
    communication,
    values,
    "self-compassion": compassion,
  });

  const checkIn = (n: number, days: number, answers: ReturnType<typeof habits>, note = "") => ({
    id: id(n),
    at: daysAgo(days),
    habits: answers,
    note,
  });

  return {
    schemaVersion: 1,
    consent: { version: CONSENT_VERSION, acceptedAt: daysAgo(100) },
    settings: { region: null },
    drafts: {},
    results: [
      result(1, 96, "demo-traits", traits([12, 10, 7, 8])),
      result(2, 61, "demo-traits", traits([11, 10, null, 8]), { flags: ["skipped"], skipped: 1 }),
      result(3, 33, "demo-traits", traits([10, 9, 7, 7]), { flags: ["fast"], secondsPerItem: 2.1 }),
      result(4, 5, "demo-traits", traits([7, 10, 6, 7])),
      result(5, 70, "demo-no-norms", [["dark-core", 21 / 6, 6]], { attentionTotal: 0 }),
      result(6, 12, "demo-no-norms", [["dark-core", 17 / 6, 6]], { attentionTotal: 0 }),
      result(7, 40, "demo-impact", [
        ["morality", 4, 2],
        ["altruism", 3.5, 2],
        ["cooperation", 2.5, 2],
        ["modesty", 3, 2],
        ["sympathy", 4, 2],
      ]),
    ],
    growth: {
      done: [
        { id: id(20), exercise: "ask-them", at: daysAgo(50) },
        { id: id(21), exercise: "cool-down", at: daysAgo(44) },
        { id: id(22), exercise: "cool-down", at: daysAgo(30) },
        { id: id(23), exercise: "listen", at: daysAgo(20) },
        { id: id(24), exercise: "friend-letter", at: daysAgo(9) },
      ],
      entries: [
        {
          id: id(30),
          createdAt: daysAgo(47),
          editedAt: null,
          exercise: null,
          title: modules.emotions.prompts[0]!.text,
          parts: [
            {
              label: "",
              text: "Demo: On Tuesday, when the toaster ate my homework. I think I wanted it to say sorry.",
            },
          ],
        },
        {
          id: id(31),
          createdAt: daysAgo(18),
          editedAt: daysAgo(17),
          exercise: null,
          title: modules.perspective.prompts[0]!.text,
          parts: [
            {
              label: "",
              text: "Demo: The dragon next door. I thought it was rude, but it can’t whisper without setting fire to things.",
            },
          ],
        },
        {
          id: id(32),
          createdAt: daysAgo(9),
          editedAt: null,
          exercise: "friend-letter",
          title: exercises["friend-letter"].title,
          parts: [
            { label: "What I did", text: "Demo: I told everyone about the hedgehog’s secret tunnel." },
            {
              label: "What my friend would say",
              text: "Demo: That wasn’t yours to tell. You usually keep secrets, and you can put this one right.",
            },
            { label: "What comes next", text: "Demo: Say sorry to the hedgehog. Bring no biscuits." },
          ],
        },
      ],
      experiments: [
        {
          id: id(40),
          createdAt: daysAgo(28),
          situation: "Demo: the wizard interrupts me",
          action: "Demo: let him finish and then go on",
          expectation: "Demo: He’ll turn me into a frog.",
          outcome: {
            at: daysAgo(24),
            happened: "Demo: He finished, and then he asked what I wanted to say.",
            compared: "better",
            takeaway: "Demo: Fewer frogs than expected.",
          },
        },
        {
          id: id(41),
          createdAt: daysAgo(3),
          situation: "Demo: someone borrows my umbrella",
          action: "Demo: ask when I’ll get it back instead of hiding theirs",
          expectation: "Demo: They’ll think I’m petty.",
          outcome: null,
        },
      ],
      checkIns: [
        checkIn(50, 43, habits(0, 1, null, 1, 0, 0)),
        checkIn(51, 36, habits(1, 1, 0, 1, 1, 0), "Demo: The toaster and I are talking again."),
        checkIn(52, 29, habits(1, 2, null, 0, 1, 1)),
        checkIn(53, 22, habits(1, 1, 1, 1, 1, 1)),
        checkIn(54, 15, habits(2, 1, null, 2, 1, 1), "Demo: Listened to a whole cloud."),
        checkIn(55, 8, habits(1, 2, 1, 2, 2, 1)),
      ],
      unsaved: {},
    },
    rounds: [
      {
        id: id(60),
        instrumentId: "demo-impact",
        createdAt: daysAgo(38),
        lastDay: daysAgo(8).slice(0, 10),
        linkKey: "",
        ownerKey: null,
        answered: 4,
        closed: {
          at: daysAgo(25),
          averages: { morality: 3.1, altruism: 3.9, cooperation: 3.6, modesty: 2.6, sympathy: 4.1 },
        },
      },
    ],
  };
}
