import { expect, test } from "@playwright/test";
import { readStore, startWithResults, uuid } from "./support/app";

const SD4_OLD = { id: uuid(1), instrumentId: "sd4", day: "2026-06-02", scores: [3.7, 3.1, 2.6, 3.3] };
const SD4_NEW = { id: uuid(2), instrumentId: "sd4", day: "2026-09-02", scores: [3.4, 3.1, 2.4, 2.1] };
const D16_OLD = { id: uuid(3), instrumentId: "d16", day: "2026-06-02", scores: [2.9] };
const D16_NEW = { id: uuid(4), instrumentId: "d16", day: "2026-09-02", scores: [2.1] };
const D70_OLD = { id: uuid(5), instrumentId: "d70", day: "2026-06-02", scores: [2.4] };
const D70_NEW = { id: uuid(6), instrumentId: "d70", day: "2026-09-02", scores: [2.1] };

test("a result explains the levels its range reaches", async ({ page }) => {
  await startWithResults(page, [D16_NEW]);
  await page.goto(`/results/${D16_NEW.id}`);
  // 2.1 against 2.17 (SD 0.74, reliability .90): 46th percentile, 1.64 to 2.56, all typical.
  await expect(page.getByText("higher than about 46 in 100 people")).toBeVisible();
  await expect(page.getByText("In the typical range", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "What this can look like" })).toBeVisible();
  await expect(page.getByText("What it can cost")).toHaveCount(3);
  await expect(page.getByText("What it can cost").first()).toBeVisible();

  await expect(page.getByRole("heading", { name: "If it’s higher than typical" })).toBeHidden();
  await page.getByText("What other scores can look like").click();
  await expect(page.getByRole("heading", { name: "If it’s higher than typical" })).toBeVisible();

  await page.getByText("How you compare with another group").click();
  await expect(page.getByText(/People in 183 countries who took it online/)).toBeVisible();

  // One scale has nothing to be compared with side by side.
  await expect(page.getByRole("heading", { name: "All scales side by side" })).toHaveCount(0);
});

test("every page with scores states its limits", async ({ page }) => {
  await startWithResults(page, [SD4_OLD, SD4_NEW]);
  for (const path of [`/results/${SD4_NEW.id}`, "/results"]) {
    await page.goto(path);
    await expect(page.getByText("These scores come from your own answers on one day.")).toBeVisible();
    const limits = page.getByRole("heading", { name: "Keep in mind" });
    await expect(limits).toBeVisible();
    await expect(page.getByText("Most of us lean toward answers that look good")).toBeVisible();
    await expect(page.getByText("This is a snapshot of one day.")).toBeVisible();
    await expect(page.getByText("It isn’t a diagnosis")).toBeVisible();
  }
});

test("the overview can be switched with the keyboard and always has a table", async ({ page }) => {
  await startWithResults(page, [SD4_NEW]);
  await page.goto(`/results/${SD4_NEW.id}`);
  const overview = page.getByRole("region", { name: "All scales side by side" });
  await expect(overview.locator(".recharts-bar-rectangle")).toHaveCount(4);
  // Screen readers get the numbers whichever drawing is showing.
  await expect(overview.getByRole("row")).toHaveCount(5);

  await overview.getByRole("radio", { name: "Bars" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(overview.getByRole("radio", { name: "Radar" })).toBeChecked();
  await expect(overview.locator(".recharts-radar-polygon")).toHaveCount(3);
  await page.keyboard.press("ArrowRight");
  await expect(overview.getByRole("radio", { name: "Table" })).toBeChecked();
  await expect(overview.locator("svg.recharts-surface")).toHaveCount(0);
  await expect(overview.getByRole("rowheader", { name: "Self-regard" })).toBeVisible();
});

test("history only calls a difference a change when it beats measurement error", async ({
  page,
}) => {
  await startWithResults(page, [D16_OLD, D16_NEW, SD4_OLD, SD4_NEW, D70_OLD, D70_NEW]);
  await page.goto("/results");
  await expect(page.getByRole("heading", { name: "Why scores move" })).toBeVisible();

  // Smallest real change for the D16: 1.96 × √2 × 0.74 × √0.10 = 0.65.
  const d16 = page.getByRole("region", { name: "Dark Factor of Personality, short form" });
  await expect(
    d16.getByText("Down by 0.8 since last time. That’s more than chance usually explains."),
  ).toBeVisible();
  await expect(d16.getByRole("link")).toHaveText([
    "Result from 2 September 2026",
    "Result from 2 June 2026",
  ]);

  const sd4 = page.getByRole("region", { name: "Short Dark Tetrad" });
  await expect(
    sd4.getByText("Down by 0.3 since last time. That’s small enough to be chance."),
  ).toBeVisible();
  await expect(sd4.getByText("No difference since last time.")).toBeVisible();
  await expect(sd4.locator("svg.recharts-surface")).toHaveCount(4);
  await sd4.getByText("Show these scores as a table").click();
  await expect(sd4.getByRole("row")).toHaveCount(3);

  // Without a published spread there's nothing to judge a difference by.
  const d70 = page.getByRole("region", { name: "Dark Factor of Personality, full form" });
  await expect(d70.getByText("so we can’t say whether a difference is more than chance")).toBeVisible();
  await expect(d70.getByText(/Down by/)).toHaveCount(0);
});

test("results from the same day are told apart by their time", async ({ page }) => {
  await startWithResults(page, [
    { ...D16_OLD, day: "2026-06-02T08:05:00.000Z" },
    { ...D16_OLD, id: uuid(7), day: "2026-06-02T17:40:00.000Z" },
    D16_NEW,
  ]);
  await page.goto("/results");
  await expect(page.getByRole("link", { name: /^Result from/ })).toHaveText([
    "Result from 2 September 2026",
    "Result from 2 June 2026 at 18:40",
    "Result from 2 June 2026 at 09:05",
  ]);
  await page.getByText("Show these scores as a table").click();
  await expect(page.getByRole("rowheader")).toHaveText([
    "2 June 2026 at 09:05",
    "2 June 2026 at 18:40",
    "2 September 2026",
  ]);
});

test("results from an older version aren't mixed with newer ones", async ({ page }) => {
  await startWithResults(page, [{ ...D16_OLD, version: "0.9.0" }, D16_NEW]);
  await page.goto("/results");
  const d16 = page.getByRole("region", { name: "Dark Factor of Personality, short form" });
  await expect(d16.getByRole("link")).toHaveCount(2);
  await expect(page.getByText("How your scores have moved")).toHaveCount(0);
  await d16.getByRole("link", { name: "Result from 2 June 2026" }).click();
  await expect(page.getByText("This questionnaire has changed since")).toBeVisible();
});

test("one result can be deleted, after a question", async ({ page }) => {
  await startWithResults(page, [D16_OLD, D16_NEW]);
  await page.goto(`/results/${D16_NEW.id}`);
  const open = page.getByRole("button", { name: "Delete this result" });
  await open.click();
  const dialog = page.getByRole("dialog", { name: "Delete this result?" });
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(open).toBeFocused();

  await open.press("Enter");
  await dialog.getByRole("button", { name: "Delete the result" }).click();
  await expect(page).toHaveURL(/\/results$/);
  await expect(page.getByRole("link", { name: /^Result from/ })).toHaveCount(1);
  const saved = await readStore(page);
  expect(saved).not.toContain(D16_NEW.id);
  expect(saved).toContain(D16_OLD.id);
});

test("citations lead to their source on the methods page", async ({ page }) => {
  await startWithResults(page, [SD4_NEW]);
  await page.goto(`/results/${SD4_NEW.id}`);
  const research = page.getByRole("region", { name: "What research says about these scales" });
  await expect(research).toBeVisible();
  const targets = await page
    .locator('a[href^="/methods#ref-"]')
    .evaluateAll((links) => [...new Set(links.map((a) => a.getAttribute("href")!.split("#")[1]!))]);
  expect(targets.length).toBeGreaterThan(2);

  await research.getByRole("link").first().click();
  await expect(page).toHaveURL(/\/methods#ref-/);
  await expect(page.getByRole("heading", { level: 1, name: "Methods and sources" })).toBeVisible();
  for (const id of targets) await expect(page.locator(`[id="${id}"]`)).toHaveCount(1);
});

test("the methods page covers every questionnaire, its licence and its sources", async ({
  page,
}) => {
  await page.goto("/methods");
  for (const name of [
    "Dark Factor of Personality, short form",
    "Dark Factor of Personality, medium form",
    "Dark Factor of Personality, full form",
    "Short Dark Triad",
    "Short Dark Tetrad",
    "How you treat people",
    "How you handle other people’s feelings",
    "Empathy",
    "Big Five, short form",
  ]) {
    const article = page.getByRole("article", { name });
    await expect(article).toBeVisible();
    for (const term of ["Published in", "Where the wording comes from", "Limits", "Licence"]) {
      await expect(article.getByText(term, { exact: true })).toBeVisible();
    }
  }
  // Every link within the page lands somewhere.
  const broken = await page
    .locator('a[href^="#"]')
    .evaluateAll((links) =>
      links
        .map((link) => link.getAttribute("href")!.slice(1))
        .filter((id) => !document.getElementById(id)),
    );
  expect(broken).toEqual([]);
  await expect(page.getByText("ITEM_TEXT_REQUIRED")).toHaveCount(0);
});
