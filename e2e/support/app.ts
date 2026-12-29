import { readFileSync } from "node:fs";
import { expect, type Page } from "@playwright/test";
import type { StoreState } from "@/lib/store/schema";

/** Tick every box on the terms page and carry on. */
export async function acceptTerms(page: Page) {
  const boxes = page.getByRole("checkbox");
  await expect(boxes).toHaveCount(3);
  for (const box of await boxes.all()) await box.check();
  await page.getByRole("button", { name: "Agree and continue" }).click();
}

/** Read the terms and agree to them through the real page. */
export async function agree(page: Page, next = "/assess") {
  await page.goto(`/start?next=${encodeURIComponent(next)}`);
  await acceptTerms(page);
  await page.waitForURL(`**${next}`);
}

/** Answer every prompt on every page, obeying attention checks, until results appear. */
export async function answerEverything(page: Page, answer: (statement: string) => number) {
  const heading = page.getByRole("heading", { level: 1, name: /^Statements/ });
  for (;;) {
    const title = await heading.textContent();
    for (const group of await page.getByRole("group").all()) {
      const statement = (await group.locator("legend").textContent()) ?? "";
      const wanted = /choose (\d)/i.exec(statement)?.[1];
      const value = wanted ? Number(wanted) : answer(statement);
      await group.getByRole("radio").nth(value - 1).check();
    }
    const finish = page.getByRole("button", { name: "See my results" });
    if (await finish.isVisible()) {
      await finish.click();
      await page.waitForURL(/\/results\/[0-9a-f-]{36}$/);
      return;
    }
    await page.getByRole("button", { name: "Next" }).click();
    await expect(heading).not.toHaveText(title ?? "");
  }
}

export const readStore = (page: Page, mode: "live" | "demo" = "live") =>
  page.evaluate(
    (key) => window.localStorage.getItem(key) ?? window.sessionStorage.getItem(key),
    `mirror:${mode}`,
  );

interface SavedResult {
  id: string;
  instrumentId: string;
  /** Day of the result, such as "2026-06-02". It counts as noon unless a time follows. */
  day: string;
  /** One raw score per scale, in the order of the data file. */
  scores: (number | null)[];
  version?: string;
}

/** Start a visit with the terms accepted and some results already saved in the browser. */
export async function startWithResults(
  page: Page,
  saved: SavedResult[],
  extra: Partial<Pick<StoreState, "growth" | "drafts" | "rounds">> = {},
) {
  const results = saved.map(({ id, instrumentId, day, scores, version }) => {
    const file = JSON.parse(
      readFileSync(`${process.cwd()}/data/instruments/${instrumentId}.json`, "utf8"),
    ) as { version: string; subscales: { id: string; itemIds: string[] }[] };
    return {
      id,
      instrumentId,
      instrumentVersion: version ?? file.version,
      completedAt: day.includes("T") ? day : `${day}T12:00:00.000Z`,
      scores: file.subscales.map(({ id: subscaleId, itemIds }, i) => {
        const raw = scores[i] ?? null;
        return {
          subscaleId,
          raw,
          answered: raw === null ? itemIds.length - 1 : itemIds.length,
          total: itemIds.length,
        };
      }),
      quality: {
        flags: [],
        secondsPerItem: 6,
        attentionMissed: 0,
        attentionTotal: 1,
        skipped: 0,
      },
      supportTopics: [],
    };
  });
  const state = JSON.stringify({
    schemaVersion: 1,
    consent: { version: 1, acceptedAt: "2026-01-01T12:00:00.000Z" },
    settings: { region: null },
    drafts: {},
    results,
    ...extra,
  });
  await page.addInitScript((value) => {
    if (!window.localStorage.getItem("mirror:live")) {
      window.localStorage.setItem("mirror:live", value);
    }
  }, state);
}

/** Make every page of the visit fail until `repair` is called, by breaking something it uses. */
export async function breakPages(page: Page, what: "one page" | "everything") {
  await page.addInitScript((everything) => {
    const check = () => {
      if (!document.documentElement.dataset.repaired) throw new Error("Broken for this test");
    };
    if (everything) {
      // The frame around every page reads the address with this.
      const original = URLSearchParams.prototype.toString;
      URLSearchParams.prototype.toString = function () {
        check();
        return original.call(this);
      };
    } else {
      // Only pages that show a date need this.
      Intl.DateTimeFormat = new Proxy(Intl.DateTimeFormat, {
        construct(target, args) {
          check();
          return Reflect.construct(target, args) as object;
        },
      });
    }
  }, what === "everything");
  return {
    repair: () => page.evaluate(() => (document.documentElement.dataset.repaired = "yes")),
  };
}

export const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

/** An internet address of its own, so the request limits of one test don't touch another. */
export const ownAddress = () => ({
  "x-forwarded-for": Array.from({ length: 4 }, () => Math.floor(Math.random() * 256)).join("."),
});
