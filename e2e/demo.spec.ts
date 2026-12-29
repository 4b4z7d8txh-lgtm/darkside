import { expect, test, type Page } from "@playwright/test";
import { acceptTerms, answerEverything, readStore, startWithResults, uuid } from "./support/app";

const banner = (page: Page) => page.getByRole("region", { name: "Demo", exact: true });

async function startDemo(page: Page) {
  await page.goto("/demo");
  await page.getByRole("button", { name: "Start the demo" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("The demo is running");
}

test("the demo has something on every page and says that it's made up", async ({ page }) => {
  await page.goto("/");
  await expect(banner(page)).toHaveCount(0);
  await page.getByRole("link", { name: "Try the demo" }).click();
  await page.getByRole("button", { name: "Start the demo" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();

  const main = page.getByRole("main");
  const stops: [string, () => Promise<void>][] = [
    [
      "One result in detail",
      () => expect(page.getByText("Compared with: An imaginary village").first()).toBeVisible(),
    ],
    [
      "Four months of results",
      async () => {
        await expect(page.getByRole("link", { name: /^Result from/ })).toHaveCount(7);
        await expect(page.getByText("That’s more than chance usually explains.").first()).toBeVisible();
      },
    ],
    [
      "Impact on others",
      () => expect(main.getByRole("link", { name: "Playing fair" })).toBeVisible(),
    ],
    [
      "What four people said",
      async () => {
        await expect(page.getByText("Average of 4 people")).toBeVisible();
        await expect(page.getByRole("button", { name: "Create the link" })).toHaveCount(0);
      },
    ],
    [
      "Exercises, journal and check-ins",
      async () => {
        await expect(page.getByText("4 of 18 exercises")).toBeVisible();
        await expect(page.getByText("You last checked in 8 days ago.")).toBeVisible();
      },
    ],
  ];
  for (const [stop, check] of stops) {
    await page.goto("/demo");
    await main.getByRole("link", { name: stop }).click();
    await check();
    await expect(banner(page)).toContainText("Demo: made-up data");
  }
  for (const path of ["/", "/growth/journal", "/growth/experiments", "/privacy", "/support"]) {
    await page.goto(path);
    await expect(banner(page)).toBeVisible();
  }
});

test("a demo questionnaire can be answered from start to result", async ({ page }) => {
  await startDemo(page);
  await page.getByRole("link", { name: "A questionnaire to try" }).click();
  await expect(page.getByRole("link", { name: "Short Dark Tetrad" })).toHaveCount(0);
  await page.getByRole("link", { name: /breakfast and dragons/ }).click();
  await page.getByRole("button", { name: "Start the questionnaire" }).click();
  // The last four statements are reversed, one on each scale: (4 + 4 + 2) / 3 = 3.3.
  await answerEverything(page, () => 4);
  await expect(page.getByText("You scored 3.3 on a scale from 1.0 to 5.0.")).toHaveCount(4);
  await expect(banner(page)).toBeVisible();
  expect(await readStore(page)).toBeNull();
});

test("the demo never touches someone's own data", async ({ page, context }) => {
  await startWithResults(page, [
    { id: uuid(1), instrumentId: "d16", day: "2026-06-02", scores: [2.5] },
  ]);
  await startDemo(page);
  const own = await readStore(page);
  expect(own).toContain(uuid(1));

  // Someone's own result can't be mistaken for a sample.
  await page.goto(`/results/${uuid(1)}`);
  await expect(page.getByText("You scored")).toHaveCount(0);

  await page.goto("/privacy");
  await page.getByRole("button", { name: "Delete the sample data" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Your own data isn’t touched.");
  await dialog.getByRole("button", { name: "Delete the sample data" }).click();
  await expect(page.getByText("The sample data is deleted.")).toBeVisible();
  expect(await readStore(page)).toBe(own);

  // The demo is now a first visit, and stays in this tab.
  await page.goto("/assess/demo-traits");
  await page.getByRole("link", { name: "Read and agree" }).click();
  await acceptTerms(page);
  await expect(page.getByRole("button", { name: "Start the questionnaire" })).toBeVisible();
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual(["mirror:live"]);
  const other = await context.newPage();
  await other.goto("/results");
  await expect(other.getByRole("heading", { level: 1, name: "Your results" })).toBeVisible();
  await expect(banner(other)).toHaveCount(0);
  await other.close();

  await banner(page).getByRole("button", { name: "Leave the demo" }).click();
  await expect(page).toHaveURL(/:\d+\/$/);
  await expect(banner(page)).toHaveCount(0);
  expect(await readStore(page, "demo")).toBeNull();
  await page.goto("/results");
  await expect(page.getByRole("link", { name: "Result from 2 June 2026" })).toBeVisible();
});

test("the sample data can be put back", async ({ page }) => {
  await startDemo(page);
  const before = await readStore(page, "demo");
  await page.goto("/growth/journal");
  await page.getByRole("button", { name: /^Delete/ }).first().click();
  await page.getByRole("dialog").getByRole("button", { name: /^Delete/ }).click();
  await expect(page.getByRole("button", { name: /^Delete/ })).toHaveCount(2);
  await page.goto("/demo");
  await page.getByRole("button", { name: "Start over with new sample data" }).click();
  await expect(page.getByText("The sample data is new again.")).toBeVisible();
  const ids = (saved: string | null) =>
    (JSON.parse(saved ?? "") as { growth: { entries: { id: string }[] } }).growth.entries.map(
      ({ id }) => id,
    );
  expect(ids(await readStore(page, "demo"))).toEqual(ids(before));
});

test("a wrong address leads into the demo and out of it", async ({ page }) => {
  await page.goto("/assess/demo-traits");
  await page.getByRole("button", { name: "Start the demo" }).click();
  await expect(banner(page)).toBeVisible();
  await expect(page.getByRole("button", { name: "Start the questionnaire" })).toBeVisible();
  await page.goto("/assess/sd4");
  await expect(page.getByRole("button", { name: "Start the questionnaire" })).toHaveCount(0);
  await page.getByRole("button", { name: "Leave the demo" }).last().click();
  await expect(banner(page)).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Short Dark Tetrad");
});
