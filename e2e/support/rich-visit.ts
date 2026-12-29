import type { Page } from "@playwright/test";
import { startWithResults, uuid } from "./app";

const at = (day: string) => `${day}T19:00:00.000Z`;

/** A browser someone has used for a few months, so every page has something to show. */
export async function startRichVisit(page: Page) {
  await startWithResults(
    page,
    [
      { id: uuid(1), instrumentId: "sd3", day: "2026-04-02", scores: [3.9, 3.1, 2.4] },
      { id: uuid(2), instrumentId: "sd3", day: "2026-07-05", scores: [3.6, 3.2, 2.3] },
      { id: uuid(3), instrumentId: "sd3", day: "2026-10-08", scores: [2.4, 3.0, 2.2] },
      { id: uuid(4), instrumentId: "d16", day: "2026-10-09", scores: [2.9] },
      { id: uuid(5), instrumentId: "sd4", day: "2026-10-10", scores: [3.8, 3.4, 2.6, 3.2] },
      { id: uuid(6), instrumentId: "d70", day: "2026-10-11", scores: [2.7] },
      { id: uuid(7), instrumentId: "meos-sf", day: "2026-10-12", scores: [14, 11, 23, 18, 17] },
      { id: uuid(8), instrumentId: "ecq", day: "2026-10-13", scores: [3.1, 2.4, 2.9, 2.2, 2.6] },
      { id: uuid(9), instrumentId: "ipip-impact", day: "2026-10-14", scores: [3, 2.5, 3.5, 4, 2] },
      { id: uuid(10), instrumentId: "mini-ipip", day: "2026-10-15", scores: [3, 3.5, 2.5, 4, 3] },
    ],
    {
      growth: {
        done: [
          { id: uuid(20), exercise: "ask-them", at: at("2026-10-20") },
          { id: uuid(21), exercise: "cool-down", at: at("2026-10-22") },
        ],
        entries: [
          {
            id: uuid(30),
            createdAt: at("2026-10-20"),
            editedAt: at("2026-10-21"),
            exercise: null,
            title: "Entry",
            parts: [{ label: "", text: "I snapped at Sam about the dishes.\n\nI said sorry later." }],
          },
        ],
        experiments: [
          {
            id: uuid(40),
            createdAt: at("2026-10-23"),
            situation: "someone interrupts me in a meeting",
            action: "let them finish and then ask to go on",
            expectation: "They’ll think I’m weak.",
            outcome: null,
          },
          {
            id: uuid(41),
            createdAt: at("2026-10-16"),
            situation: "my brother is late",
            action: "ask what happened first",
            expectation: "We’ll argue anyway.",
            outcome: {
              at: at("2026-10-19"),
              happened: "His train was cancelled.",
              compared: "better",
              takeaway: "Asking first is quicker.",
            },
          },
        ],
        checkIns: ["2026-10-01", "2026-10-08", "2026-10-16"].map((day, i) => ({
          id: uuid(50 + i),
          at: at(day),
          habits: {
            perspective: 1,
            emotions: 2,
            repair: null,
            communication: 0,
            values: 1,
            "self-compassion": 1,
          },
          note: i === 1 ? "A long week." : "",
        })),
        unsaved: { "full-apology": { sorry: "I’m sorry I laughed at you." } },
      },
      rounds: [
        {
          id: uuid(60),
          instrumentId: "ipip-impact",
          createdAt: at("2026-08-02"),
          lastDay: "2026-09-01",
          linkKey: "a".repeat(43),
          ownerKey: null,
          answered: 3,
          closed: {
            at: at("2026-08-20"),
            averages: { morality: 3.3, altruism: 3, cooperation: 2.8, modesty: null, sympathy: 2 },
          },
        },
        {
          id: uuid(61),
          instrumentId: "ipip-impact",
          createdAt: at("2026-10-17"),
          lastDay: "2026-11-16",
          linkKey: "b".repeat(43),
          ownerKey: null,
          answered: 4,
          closed: {
            at: at("2026-11-02"),
            averages: { morality: 3.2, altruism: 3.9, cooperation: 2.1, modesty: 3.6, sympathy: 2.4 },
          },
        },
      ],
    },
  );
}
