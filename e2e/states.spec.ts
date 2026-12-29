import { expect, test } from "@playwright/test";
import { breakPages, startWithResults, uuid } from "./support/app";

const SAVED = [{ id: uuid(1), instrumentId: "d16", day: "2026-06-02", scores: [2.5] }];

test("the home page counts what is really there", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Self-reflection on dark personality traits",
  );
  const rows = page.getByRole("region", { name: "Where the questionnaires come from" }).locator("tbody tr");
  const count = await rows.count();
  expect(count).toBeGreaterThan(5);
  await expect(page.getByText(`${count} questionnaires. The shortest has 16 statements`)).toBeVisible();
  // The one with missing wording can't be taken, so it isn't promised either.
  await expect(rows.filter({ hasText: "medium form" })).toHaveCount(0);

  await page.getByRole("link", { name: "Start a questionnaire" }).first().click();
  await expect(page.getByRole("heading", { level: 1, name: "Questionnaires" })).toBeVisible();
  await expect(page.getByRole("main").getByRole("listitem").getByRole("link")).toHaveCount(count);
});

test("a page that fails says so and can be tried again", async ({ page }) => {
  await startWithResults(page, SAVED);
  const { repair } = await breakPages(page, "one page");
  await page.goto("/results");
  const title = page.getByRole("heading", { level: 1, name: "This page didn’t load properly" });
  await expect(title).toBeFocused();
  await expect(page.getByRole("link", { name: "Get support" })).toBeVisible();
  await repair();
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("link", { name: "Result from 2 June 2026" })).toBeVisible();
});

test("when everything fails, there are still numbers to call", async ({ page }) => {
  const { repair } = await breakPages(page, "everything");
  await page.goto("/growth");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Mirror isn’t working right now");
  await expect(page).toHaveTitle("Mirror isn’t working right now");
  await expect(page.getByRole("link", { name: "999" })).toHaveAttribute("href", "tel:999");
  await expect(page.getByRole("link", { name: "116 123" })).toHaveAttribute("href", "tel:116123");
  await expect(page.getByRole("link", { name: "Find A Helpline" })).toBeVisible();
  await repair();
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Growth");
});

test("a slow page shows that it's on its way", async ({ page }) => {
  await page.goto("/");
  const loading = page.getByRole("status").getByText("Loading…");
  await expect(loading).toHaveCount(0);
  let arrive = () => {};
  const held = new Promise<void>((resolve) => (arrive = resolve));
  await page.route(/\/methods/, async (route) => {
    await held;
    await route.continue();
  });
  await page.getByRole("main").getByRole("link", { name: "Read about methods and sources" }).click();
  await expect(loading).toHaveCount(1);
  arrive();
  await expect(page.getByRole("heading", { level: 1, name: "Methods and sources" })).toBeVisible();
  await expect(loading).toHaveCount(0);
});

test("an unknown address gets a way back", async ({ page }) => {
  const response = await page.goto("/no-such-page");
  expect(response?.status()).toBe(404);
  await page.getByRole("link", { name: "Go to the home page" }).click();
  await expect(page).toHaveURL(/:\d+\/$/);
});

test("without scripts, the pages say why nothing happens", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  for (const path of ["/assess", "/results", "/growth/journal", "/360", "/demo"]) {
    await page.goto(path);
    await expect(
      page.getByRole("heading", { name: "Your browser isn’t running JavaScript" }),
    ).toBeVisible();
    await expect(page.getByText("Loading…")).toBeHidden();
  }
  await page.getByRole("link", { name: "numbers you can call" }).click();
  await expect(page.getByRole("link", { name: "Call 116 123" })).toBeVisible();
  await context.close();
});

test("search engines are asked to leave personal pages alone", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  for (const path of ["/api/", "/rate", "/results"]) expect(robots).toContain(`Disallow: ${path}\n`);
});
