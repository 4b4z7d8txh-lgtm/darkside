import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { acceptTerms, agree, readStore, startWithResults, uuid } from "./support/app";

const saved = async (page: Page) => JSON.parse((await readStore(page)) ?? "null").growth;
const HABITS = [
  "I asked someone how they saw things.",
  "I calmed down before I reacted.",
  "I owned up to something, or put it right.",
  "I said openly what I wanted.",
  "I did something that fits the person I want to be.",
  "I was fair to myself after a mistake.",
];

test("notes survive a reload, move to the journal and fill the circle", async ({ page }) => {
  await agree(page, "/growth");
  await expect(page.getByText("0 of 18 exercises")).toBeVisible();
  await page.getByRole("link", { name: "Seeing their side" }).click();
  await page.getByRole("link", { name: "Ask instead of guessing" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ask instead of guessing");
  await expect(page.getByRole("button", { name: "Mark as done" })).toBeVisible();
  await page.getByLabel("What happened").fill("We argued about the dishes.");
  await page.getByLabel("My guess").fill("She thought I didn’t care.");

  await page.reload();
  await expect(page.getByLabel("What happened")).toHaveValue("We argued about the dishes.");
  await page.goto("/growth");
  await page.getByRole("link", { name: "Carry on with “Ask instead of guessing”" }).click();
  await page.getByRole("button", { name: "Save to my journal and mark as done" }).click();
  await expect(page.getByRole("heading", { name: "Done" })).toBeFocused();
  await page.getByRole("link", { name: "Open my journal" }).click();

  const entry = page.getByRole("listitem").filter({ hasText: "Ask instead of guessing" });
  await expect(entry).toContainText("She thought I didn’t care.");
  await expect(entry).not.toContainText("What surprised me");

  await page.goto("/growth");
  await expect(page.getByText("1 of 18 exercises")).toBeVisible();
  await expect(page.getByText("Carry on with")).toHaveCount(0);
});

test("exercises can be read before agreeing, and writing needs consent", async ({ page }) => {
  await page.goto("/growth/repair/full-apology");
  await expect(page.getByText("Leave the other person alone if")).toBeVisible();
  await expect(page.getByText("Say that you’re sorry, and for what.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Read and agree" })).toBeVisible();
  await expect(page.getByRole("textbox")).toHaveCount(0);
  await page.getByRole("link", { name: "Read and agree" }).click();
  await acceptTerms(page);
  await page.waitForURL("**/growth/repair/full-apology");
  await expect(page.getByRole("textbox")).toHaveCount(5);

  await page.evaluate(() => localStorage.clear());
  await page.goto("/growth/journal");
  await expect(page.getByRole("heading", { name: "Read this first" })).toBeVisible();
  await expect(page.getByRole("textbox")).toHaveCount(0);
});

test("journal entries can be written from a question, edited and deleted", async ({ page }) => {
  await startWithResults(page, []);
  await page.goto("/growth/emotions");
  const question = "What helped you calm down the last time you managed to?";
  await page.getByRole("link", { name: `Write about this ${question}` }).click();
  const field = page.getByRole("textbox", { name: question });
  await page.getByRole("button", { name: "Save this entry" }).click();
  await expect(field).toBeFocused();
  await expect(page.getByText("Write something first, then save.")).toBeVisible();

  // Every question keeps its own draft.
  await field.fill("A walk round the block.");
  await page.getByLabel("Question to start from").selectOption({ label: "No question, just write" });
  await expect(page.getByRole("textbox", { name: "Your entry" })).toHaveValue("");
  await page.getByLabel("Question to start from").selectOption({ label: question });
  await expect(field).toHaveValue("A walk round the block.");
  await page.getByRole("button", { name: "Save this entry" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Saved." })).toBeVisible();

  const entry = page.getByRole("listitem").filter({ hasText: question });
  await expect(entry).toContainText("A walk round the block.");
  await entry.getByRole("button", { name: `Edit “${question}”` }).click();
  await expect(entry.getByRole("textbox")).toBeFocused();
  await entry.getByRole("textbox").fill("A walk, and <b>no</b> phone.");
  await entry.getByRole("button", { name: "Save changes" }).click();
  await expect(entry).toContainText("A walk, and <b>no</b> phone.");
  await expect(entry).toContainText("Edited on");

  await entry.getByRole("button", { name: `Delete “${question}”` }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Keep it" }).click();
  await expect(entry).toBeVisible();
  await entry.getByRole("button", { name: `Delete “${question}”` }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Delete the entry" }).click();
  await expect(page.getByText("Nothing here yet.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Your entries" })).toBeFocused();
  expect((await saved(page)).entries).toEqual([]);
});

test("an if–then plan becomes an experiment with a result", async ({ page }) => {
  await startWithResults(page, []);
  await page.goto("/growth/values/if-then");
  await page.getByLabel("If …").fill("Alex is late on Friday");
  await page.getByLabel("then I’ll …").fill("ask how the journey was");
  await page.getByRole("button", { name: "Turn it into an experiment" }).click();
  await page.waitForURL("**/growth/experiments");
  await expect(page.getByLabel("If … (who, where and when)")).toHaveValue("Alex is late on Friday");

  await page.getByRole("button", { name: "Save this plan" }).click();
  await expect(page.getByLabel("What I expect to happen")).toBeFocused();
  await page.getByLabel("What I expect to happen").fill("We’ll argue anyway.");
  await page.getByRole("button", { name: "Save this plan" }).click();

  const waiting = page.getByRole("region", { name: "Waiting for a result" });
  await expect(waiting).toContainText("ask how the journey was");
  await page.goto("/growth");
  await page.getByRole("link", { name: "Finish your experiment" }).click();
  await waiting.getByRole("button", { name: "Write down what happened" }).click();
  await waiting.getByLabel("What happened").fill("We had a nice evening.");
  await waiting.getByRole("button", { name: "Save the result" }).click();
  await expect(waiting.getByText("Choose one.")).toBeVisible();
  await waiting.getByRole("radio", { name: "Better" }).check();
  await waiting.getByRole("button", { name: "Save the result" }).click();

  const finished = page.getByRole("region", { name: "Finished" });
  await expect(finished).toContainText("We had a nice evening.");
  await expect(finished).toContainText("Better");
  await expect(waiting).toHaveCount(0);
});

test("the weekly check-in is marked as untested and offers support", async ({ page }) => {
  await startWithResults(page, []);
  await page.goto("/growth/check-in");
  await expect(page.getByText("Experimental, unvalidated")).toBeVisible();
  await page.getByRole("radio", { name: "I’d like to talk to someone" }).check();
  await expect(page.getByRole("link", { name: "See who you can talk to" })).toBeVisible();

  await page.getByRole("button", { name: "Save this check-in" }).click();
  await expect(page.getByText("Choose an answer for each line.").first()).toBeVisible();
  const answers = ["Several times", "Once or twice", "No occasion", "Not at all"];
  for (const [i, habit] of HABITS.entries()) {
    await page
      .getByRole("group", { name: habit })
      .getByRole("radio", { name: answers[i % 4] })
      .check();
  }
  await page.getByLabel("Something to remember from this week").fill("Slept badly.");
  await page.getByRole("button", { name: "Save this check-in" }).click();
  await expect(page.getByRole("heading", { name: "Check-in saved" })).toBeFocused();

  const table = page.getByRole("table");
  await expect(table.getByRole("row", { name: HABITS[2] })).toContainText("No occasion");
  await expect(table.getByRole("row", { name: HABITS[3] })).toContainText("Not at all");
  const { checkIns, unsaved } = await saved(page);
  expect(checkIns).toHaveLength(1);
  expect(checkIns[0].habits).toEqual({
    perspective: 2,
    emotions: 1,
    repair: null,
    communication: 0,
    values: 2,
    "self-compassion": 1,
  });
  expect(unsaved).toEqual({});
  expect(JSON.stringify(checkIns)).not.toContain("talk");

  await page.getByText("See notes or delete a check-in").click();
  await expect(page.getByText("Slept badly.")).toBeVisible();
  await page.getByRole("button", { name: /^Delete the check-in from/ }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Delete the check-in" }).click();
  await expect(page.getByText("Your check-ins will show up here")).toBeVisible();
});

test("a long break is met without counting or blame", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-06-01T10:00:00Z") });
  await startWithResults(page, []);
  await page.goto("/growth/check-in");
  for (const habit of HABITS) {
    await page.getByRole("group", { name: habit }).getByRole("radio", { name: "Not at all" }).check();
  }
  await page.getByRole("button", { name: "Save this check-in" }).click();
  await page.goto("/growth");
  await expect(page.getByText("You checked in today.")).toBeVisible();
  await expect(page.getByRole("link", { name: "See your check-ins" })).toBeVisible();

  await page.clock.setSystemTime(new Date("2026-07-11T10:00:00Z"));
  await page.goto("/growth");
  await expect(page.getByText("You last checked in 40 days ago.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Check in", exact: true })).toBeVisible();
  await expect(page.getByText(/streak|missed|overdue|behind/i)).toHaveCount(0);
});

test("the calendar reminder is made in the browser and says little", async ({ page }) => {
  await startWithResults(page, []);
  await page.goto("/growth/check-in");
  const waiting = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download the reminder" }).click();
  const download = await waiting;
  expect(download.suggestedFilename()).toBe("weekly-check-in.ics");
  const file = readFileSync(await download.path(), "utf8");
  expect(file).toContain("RRULE:FREQ=WEEKLY");
  expect(file).toContain("SUMMARY:Weekly check-in");
  expect(file).not.toMatch(/mirror/i);
});

test("scores suggest exercises, and the impact page leads to them", async ({ page }) => {
  await startWithResults(page, [
    { id: uuid(1), instrumentId: "sd4", day: "2026-06-02", scores: [4.8, 1.2, 1.2, 1.1] },
  ]);
  await page.goto("/growth");
  const suggested = page.getByRole("region", { name: "Suggested by your scores" });
  await expect(suggested.getByRole("link")).toHaveText(["Ask openly or say no"]);
  await expect(suggested).toContainText("hasn’t been tested");

  await page.goto("/impact");
  await page
    .getByRole("region", { name: "Spite" })
    .getByRole("link", { name: "Calm your body first" })
    .click();
  await page.waitForURL("**/growth/emotions/cool-down");
});

test("the breathing guide starts and stops on request", async ({ page }) => {
  await page.clock.install();
  await startWithResults(page, []);
  await page.goto("/growth/emotions/cool-down");
  const guide = page.getByRole("region", { name: "Breathing guide" });
  await expect(guide).toContainText("In for four, out for six.");
  await guide.getByRole("button", { name: "Start the guide" }).click();
  await expect(guide).toContainText("Breathe in");
  for (let second = 0; second < 5; second++) await page.clock.runFor(1000);
  await expect(guide).toContainText("Breathe out");
  await guide.getByRole("button", { name: "Stop the guide" }).click();
  await expect(guide).toContainText("In for four, out for six.");
});

test("professional help is one step away from the footer", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("contentinfo").getByRole("link", { name: "Professional help" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("When to get professional help");
  await expect(page.getByText("It can’t replace a doctor or a therapist")).toBeVisible();
  await expect(page.getByRole("link", { name: "Find NHS talking therapies" })).toHaveAttribute(
    "href",
    /^https:\/\/www\.nhs\.uk\//,
  );
});
