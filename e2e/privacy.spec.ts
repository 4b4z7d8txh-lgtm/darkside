import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { agree, readStore, startWithResults, uuid } from "./support/app";

const RESULT = { id: uuid(1), instrumentId: "sd3", day: "2026-06-02", scores: [3, 2.5, 2] };

async function write(page: Page, text: string) {
  await page.goto("/growth/journal");
  await page.getByLabel("Your entry").fill(text);
  await page.getByRole("button", { name: "Save this entry" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Saved" })).toBeVisible();
}

const traces = (page: Page) =>
  page.evaluate(() => ({ device: { ...localStorage }, tab: { ...sessionStorage } }));

test("everything can be downloaded, deleted and loaded again", async ({ page }) => {
  await startWithResults(page, [RESULT]);
  await write(page, "I snapped at Sam.");
  const before = await readStore(page);

  await page.goto("/results");
  await page.getByRole("link", { name: "Download or delete your data" }).click();
  await expect(page.getByText("You have 1 result and 1 journal entry.")).toBeVisible();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Download my data" }).click(),
  ]);
  expect(download.suggestedFilename()).toMatch(/^mirror-\d{4}-\d{2}-\d{2}\.json$/);
  const path = await download.path();
  expect(readFileSync(path, "utf8")).toContain("I snapped at Sam.");

  await page.getByRole("button", { name: "Delete everything" }).click();
  const dialog = page.getByRole("dialog", { name: "Delete everything in this browser?" });
  await dialog.getByRole("button", { name: "Keep my data" }).click();
  expect(await readStore(page)).toBe(before);
  await page.getByRole("button", { name: "Delete everything" }).click();
  await dialog.getByRole("button", { name: "Delete everything" }).click();
  await expect(page.getByText("Everything is deleted.")).toBeVisible();
  await expect(page.getByText("Nothing you’ve answered or written is saved here.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Delete everything" })).toHaveCount(0);
  expect(await traces(page)).toEqual({ device: {}, tab: {} });

  const [chooser] = await Promise.all([
    page.waitForEvent("filechooser"),
    page.getByRole("button", { name: "Load a saved file" }).click(),
  ]);
  await chooser.setFiles(path);
  await expect(page.getByText("Your file is loaded.")).toBeVisible();
  expect(JSON.parse((await readStore(page)) ?? "")).toEqual(JSON.parse(before ?? ""));
  await page.goto("/growth/journal");
  await expect(page.getByText("I snapped at Sam.")).toBeVisible();
});

test("loading a file asks before it replaces anything", async ({ page }) => {
  await startWithResults(page, [RESULT]);
  await page.goto("/privacy");
  const input = page.locator('input[type="file"]');
  await input.setInputFiles({
    name: "holiday.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"hello":"there"}'),
  });
  await expect(page.getByText("That isn’t a file from Mirror.")).toBeVisible();

  const data = JSON.parse((await readStore(page)) ?? "") as { results: { id: string }[] };
  const file = {
    app: "mirror",
    format: 1,
    mode: "live",
    exportedAt: "2026-02-10T12:00:00.000Z",
    data: { ...data, results: data.results.flatMap((r) => [r, { ...r, id: uuid(2) }]) },
  };
  const choose = () =>
    input.setInputFiles({
      name: "mirror-2026-02-10.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(file)),
    });
  await choose();
  await expect(page.getByText("This file is from 10 February 2026 and holds 2 results.")).toBeVisible();
  await page.getByRole("button", { name: "Keep what’s here" }).click();
  await expect(page.getByText("You have 1 result.")).toBeVisible();
  await choose();
  await page.getByRole("button", { name: "Replace my data" }).click();
  await expect(page.getByText("You have 2 results.")).toBeVisible();
});

test("data can move to “until I close this tab”", async ({ page, context }) => {
  const warning = page.getByText("after about a week without a visit");
  await agree(page, "/growth");
  await expect(warning).toBeVisible();
  await page.goto("/privacy");
  await expect(page.getByRole("radio", { name: "Until I delete it" })).toBeChecked();
  await expect(warning).toBeVisible();
  await page.getByRole("radio", { name: "Until I close this tab" }).check();
  await expect(warning).toHaveCount(0);
  const { device, tab } = await traces(page);
  expect(Object.keys(device)).toEqual([]);
  expect(Object.keys(tab)).toEqual(["mirror:live"]);
  await page.reload();
  await expect(page.getByRole("radio", { name: "Until I close this tab" })).toBeChecked();
  const other = await context.newPage();
  await other.goto("/privacy");
  await expect(other.getByText("Nothing you’ve answered or written is saved here.")).toBeVisible();
});

test("a visit sets no cookies and only talks to this site", async ({ page, context, baseURL }) => {
  const elsewhere: string[] = [];
  const posted: string[] = [];
  page.on("request", (request) => {
    const url = request.url();
    if (!url.startsWith(baseURL ?? "") && !/^(blob|data):/.test(url)) elsewhere.push(url);
    if (request.method() !== "GET") posted.push(url);
  });
  await startWithResults(page, [RESULT]);
  for (const path of ["/", `/results/${RESULT.id}`, "/impact", "/methods", "/support", "/privacy"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  }
  await write(page, "Private words");
  await page.waitForLoadState("networkidle");
  expect(elsewhere).toEqual([]);
  expect(posted).toEqual([]);
  expect(await context.cookies()).toEqual([]);
});

test("nothing is saved before someone agrees", async ({ page }) => {
  for (const path of ["/", "/start", "/assess", "/assess/sd3", "/growth", "/growth/journal"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  }
  expect(await traces(page)).toEqual({ device: {}, tab: {} });
});

test("a browser that can't save says so, and one that can't read keeps the data", async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem("mirror:live", '{"schemaVersion":1,"results":"broken"}');
  });
  await page.goto("/results");
  await expect(page.getByText("Some of your saved data can’t be read")).toBeVisible();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Download it" }).click(),
  ]);
  expect(readFileSync(await download.path(), "utf8")).toContain("broken");
  await page.getByRole("button", { name: "Delete it" }).click();
  await expect(page.getByText("Some of your saved data can’t be read")).toHaveCount(0);

  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("Full", "QuotaExceededError");
    };
  });
  await page.goto("/start");
  for (const box of [0, 1, 2]) await page.getByRole("checkbox").nth(box).check();
  await page.getByRole("button", { name: "Agree and continue" }).click();
  await expect(page.getByText("Your browser isn’t saving anything")).toBeVisible();
});
