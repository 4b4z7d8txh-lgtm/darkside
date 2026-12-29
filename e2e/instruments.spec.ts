import { expect, test } from "@playwright/test";
import { agree, answerEverything } from "./support/app";

test("the person picks a length for the Dark Factor", async ({ page }) => {
  await agree(page);
  const section = page.getByRole("region", { name: "Dark Factor of Personality" });
  await expect(section.getByRole("heading", { level: 3 })).toHaveText([
    "Short form",
    "Medium form",
    "Full form",
  ]);
  await expect(section.getByRole("link")).toHaveText(["Short form", "Full form"]);
  await section.getByRole("link", { name: "Short form" }).click();
  await expect(page).toHaveURL(/\/assess\/d16$/);
  await expect(page.getByText("16 statements, about 2 minutes.")).toBeVisible();
});

test("D16 compares with a published group and offers support without judging", async ({ page }) => {
  await agree(page, "/assess/d16");
  await page.getByRole("button", { name: "Start the questionnaire" }).click();
  await answerEverything(page, (statement) =>
    statement.includes("I would like to make some people suffer") ? 4 : 3,
  );
  // Fifteen 3s and one 4 on a statement that isn't reversed: 49 / 16 = 3.0625.
  await expect(page.getByText("You scored 3.1 on a scale from 1.0 to 5.0.")).toBeVisible();
  await expect(page.getByText(/higher than about \d+ in 100 people/)).toBeVisible();

  const support = page.getByRole("region", { name: "Support is there if you’d like it" });
  await expect(support).toContainText("Many people have thoughts like that");
  await support.getByRole("link", { name: "See who you can talk to" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Get support" })).toBeVisible();
});

test("D70 shows a score but no comparison, because no averages were found", async ({ page }) => {
  await agree(page, "/assess/d70");
  await page.getByRole("button", { name: "Start the questionnaire" }).click();
  await answerEverything(page, () => 2);
  // 35 answers of 2 and 35 reversed (4 each): 210 / 70 = 3.
  await expect(page.getByText("You scored 3.0 on a scale from 1.0 to 5.0.")).toBeVisible();
  await expect(page.getByText("We found no published averages")).toBeVisible();
  await expect(page.getByText(/in 100 people/)).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Support is there" })).toHaveCount(0);
});

test("SD4 scores four traits", async ({ page }) => {
  await agree(page, "/assess/sd4");
  await page.getByRole("button", { name: "Start the questionnaire" }).click();
  await answerEverything(page, (statement) => (/fist-fight|sports/.test(statement) ? 1 : 2));
  await expect(page.getByRole("heading", { level: 3 })).toHaveText([
    "Strategic influence",
    "Self-regard",
    "Impulsive boldness",
    "Taste for harshness",
  ]);
  // Sadism: two 1s and five 2s, 12 / 7 = 1.7.
  await expect(page.getByText("You scored 1.7 on a scale from 1.0 to 5.0.")).toBeVisible();
});

test("rushed, identical answers are pointed out but not punished", async ({ page }) => {
  await agree(page, "/assess/ipip-impact");
  await page.getByRole("button", { name: "Start the questionnaire" }).click();
  await answerEverything(page, () => 3);
  await expect(page.getByRole("heading", { name: "Read this result with extra care" })).toBeVisible();
  const pace = /^You took (less than a|about one|about [\d.]+) seconds? per statement\./;
  await expect(page.getByText(pace)).toBeVisible();
  await expect(page.getByText("You gave the same answer to every statement.")).toBeVisible();
  await expect(page.getByText("None of this changes your scores.")).toBeVisible();
  await expect(page.getByText("You scored 3.0 on a scale from 1.0 to 5.0.")).toHaveCount(5);
});
