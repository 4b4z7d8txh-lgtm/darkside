import { expect, test } from "@playwright/test";
import { agree, answerEverything, startWithResults, uuid } from "./support/app";

const SD4 = { id: uuid(1), instrumentId: "sd4", day: "2026-06-02", scores: [2.9, 2.8, 2.0, 4.4] };
// Worsen, Inauthentic, Enhance, Divert, Conceal.
const MEOS = {
  id: uuid(2),
  instrumentId: "meos-sf",
  day: "2026-06-03",
  scores: [22, 12, 26, 24, 21],
};
const PATTERNS = ["Manipulation", "Entitlement", "Callousness", "Spite"];

test("the impact page can be read before taking anything", async ({ page }) => {
  await startWithResults(page, []);
  await page.goto("/");
  if (await page.getByRole("button", { name: "Open menu" }).isVisible()) {
    await page.getByRole("button", { name: "Open menu" }).click();
  }
  await page.getByRole("banner").getByRole("link", { name: "Impact on others" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Impact on others" })).toBeVisible();

  const start = page.getByRole("region", { name: "Your scores aren’t here yet" });
  await expect(start.getByRole("link")).toHaveCount(5);
  await expect(start.getByRole("link", { name: "How you treat people" })).toBeVisible();
  for (const name of PATTERNS) {
    const section = page.getByRole("region", { name });
    await expect(section).toBeVisible();
    await expect(section.getByRole("heading", { name: "Questions to think about" })).toBeVisible();
    await expect(section.getByText("Your scores")).toHaveCount(0);
  }
  await expect(page.getByText("In the typical range")).toHaveCount(0);
});

test("each pattern shows its own scales, and nothing is added up", async ({ page }) => {
  await startWithResults(page, [SD4, MEOS]);
  await page.goto("/impact");

  const manipulation = page.getByRole("region", { name: "Manipulation" });
  const rows = manipulation.getByRole("listitem");
  // Worsen 22 against 11.54 (SD 3.92): 18.5 to 25.5, all above 15.46.
  const pressure = rows.filter({ hasText: "Using bad feelings as pressure" });
  await expect(pressure).toContainText("Higher than typical");
  await expect(pressure).toContainText("Goes with this pattern");
  // Inauthentic 12 against 17.23 (SD 4.09): 7.8 to 16.2, so it may be typical or lower.
  const insincere = rows.filter({ hasText: "Guilt, sulking and flattery" });
  await expect(insincere).toContainText("Between lower and typical");
  await expect(insincere).toContainText("Points away from this pattern");
  await expect(manipulation.getByRole("link", { name: "How you treat people" })).toBeVisible();

  const spite = page.getByRole("region", { name: "Spite" });
  await expect(spite.getByRole("listitem").filter({ hasText: "Taste for harshness" })).toContainText(
    "Goes with this pattern",
  );

  // Comforting and cheering up are at the average, so they count as help.
  const helps = page.getByRole("region", { name: "What already helps the people around you" });
  await expect(helps.getByRole("link")).toHaveText(["Comforting people", "Cheering people up"]);

  await expect(page.getByText("never added up into one number")).toBeVisible();
  await expect(page.getByText(/toxicity|overall score|total score/i)).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Keep in mind" })).toBeVisible();
  await page.getByRole("link", { name: "See who you can talk to" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Get support" })).toBeVisible();
});

test("added-up scores show whole numbers and lead to the impact page", async ({ page }) => {
  await agree(page, "/assess/meos-sf");
  await page.getByRole("button", { name: "Start the questionnaire" }).click();
  await answerEverything(page, (statement) => (statement.includes("I use anger") ? 4 : 3));
  // "I use anger…" is one of six on its scale: five 3s and one 4 make 19.
  await expect(page.getByText("You scored 19 on a scale from 6 to 30.")).toBeVisible();
  await expect(page.getByText("You scored 18 on a scale from 6 to 30.")).toHaveCount(4);

  const support = page.getByRole("region", { name: "Support is there if you’d like it" });
  await expect(support).toContainText("there are people you can talk to in confidence");

  await page.getByRole("link", { name: "See the impact on others" }).click();
  await expect(page).toHaveURL(/\/impact$/);
  await expect(page.getByRole("region", { name: "Manipulation" })).toContainText(
    "Using bad feelings as pressure",
  );
});

test("the empathy questionnaire uses its own four-point answers", async ({ page }) => {
  await agree(page, "/assess/ecq");
  await page.getByRole("button", { name: "Start the questionnaire" }).click();
  await expect(page.getByRole("group").first().getByRole("radio")).toHaveCount(4);
  await answerEverything(page, () => 4);
  // Two of the four affective-drive answers are reversed: 1 + 4 + 4 + 1 = 10.
  await expect(page.getByText("You scored 10 on a scale from 4 to 16.")).toBeVisible();
  // Reading people: six statements, three reversed: 4 + 1 + 4 + 1 + 1 + 4 = 15.
  await expect(page.getByText("You scored 15 on a scale from 6 to 24.")).toBeVisible();
});
