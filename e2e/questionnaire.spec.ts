import { expect, test } from "@playwright/test";
import { agree, answerEverything, readStore } from "./support/app";

test("terms come before any questionnaire", async ({ page }) => {
  await page.goto("/assess/sd3");
  await expect(page.getByRole("button", { name: "Start the questionnaire" })).toHaveCount(0);
  await page.getByRole("link", { name: "Read and agree" }).click();
  await expect(page.getByRole("heading", { name: "Before you start" })).toBeVisible();
  await expect(page.getByText("This is reflection, not a diagnosis")).toBeVisible();

  await page.getByRole("button", { name: "Agree and continue" }).click();
  await expect(page.getByText("Mirror is for adults.")).toBeVisible();
  await expect(page.getByRole("checkbox", { name: "I’m 18 or older." })).toBeFocused();
  expect(await readStore(page)).toBeNull();

  for (const box of await page.getByRole("checkbox").all()) await box.check();
  await page.getByRole("button", { name: "Agree and continue" }).click();
  await expect(page).toHaveURL(/\/assess\/sd3$/);
  await expect(page.getByRole("button", { name: "Start the questionnaire" })).toBeVisible();
});

test("SD3 from start to result", async ({ page }) => {
  await agree(page, "/assess/sd3");
  await page.getByRole("button", { name: "Start the questionnaire" }).click();
  await answerEverything(page, () => 3);

  await expect(page.getByRole("heading", { level: 1, name: "Short Dark Triad" })).toBeVisible();
  await expect(page.getByText("You scored 3.0 on a scale from 1.0 to 5.0.")).toHaveCount(3);
  // (3 − 25.16/9) ÷ (6.11/9) = 0.30, which is the 62nd percentile.
  await expect(page.getByText("higher than about 62 in 100 people")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Keep in mind" })).toBeVisible();
  await expect(page.getByText("It isn’t a diagnosis")).toBeVisible();

  const saved = await readStore(page);
  expect(saved).toContain('"results":[{');
  expect(saved, "single answers must be gone").not.toContain("sd3-1");
});

test("unfinished answers survive a reload", async ({ page }) => {
  await agree(page, "/assess/sd3");
  await page.getByRole("button", { name: "Start the questionnaire" }).click();
  await page.getByRole("group").first().getByRole("radio").nth(1).check();
  await page.reload();
  await expect(page.getByText("You’ve answered 1 of 28 so far.")).toBeVisible();
  await page.getByRole("button", { name: "Continue where you left off" }).click();
  await expect(page.getByRole("group").first().getByRole("radio").nth(1)).toBeChecked();
});

test("a skipped statement leaves its scale unscored", async ({ page }) => {
  await agree(page, "/assess/sd3");
  await page.getByRole("button", { name: "Start the questionnaire" }).click();
  for (const group of (await page.getByRole("group").all()).slice(1)) {
    const statement = (await group.locator("legend").textContent()) ?? "";
    const wanted = /choose (\d)/i.exec(statement)?.[1];
    await group.getByRole("radio").nth(Number(wanted ?? 3) - 1).check();
  }
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByRole("alert").getByText("One statement has no answer")).toBeVisible();
  await page.getByRole("link", { name: "Go to statement 1" }).click();
  await expect(page.getByRole("group").first().getByRole("radio").first()).toBeFocused();
  await page.getByRole("button", { name: "Continue without answering" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Statements 7 to 12 of 28");
  await answerEverything(page, () => 3);
  await expect(page.getByText("Not scored. You answered 8 of its 9 statements")).toBeVisible();
  await expect(page.getByText("You scored 3.0")).toHaveCount(2);
});

test("a questionnaire with missing wording can't be taken", async ({ page, request }) => {
  const html = await (await request.get("/assess/d35")).text();
  expect(html).not.toContain("ITEM_TEXT_REQUIRED");
  expect(html).not.toContain("Payback needs to be quick and nasty");

  await agree(page);
  await expect(page.getByRole("link", { name: /medium form/ })).toHaveCount(0);
  await page.goto("/assess/d35");
  await expect(page.getByText("This questionnaire isn’t available yet")).toBeVisible();
  await expect(page.getByRole("button", { name: "Start the questionnaire" })).toHaveCount(0);
});

test("demo questions are out of reach in a real visit", async ({ page }) => {
  await agree(page, "/assess/demo-traits");
  await expect(page.getByRole("heading", { name: "This is a demo questionnaire" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Start the questionnaire" })).toHaveCount(0);
});
