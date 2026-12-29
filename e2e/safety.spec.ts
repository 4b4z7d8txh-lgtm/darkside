import { expect, test } from "@playwright/test";
import { startWithResults } from "./support/app";

test("support is one step away on every page and works without scripts", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  for (const path of ["/", "/start", "/assess/sd3", "/results", "/growth/journal", "/nothing-here"]) {
    await page.goto(path);
    await page.getByRole("banner").getByRole("link", { name: "Get support" }).click();
    await expect(page).toHaveURL(/\/support$/);
  }
  await expect(page.getByRole("link", { name: "Call 999" })).toHaveAttribute("href", "tel:999");
  await expect(page.getByRole("link", { name: "Call 116 123" })).toHaveAttribute("href", "tel:116123");
  await expect(page.getByRole("link", { name: "Call 111", exact: true })).toBeVisible();
  await context.close();
});

test("the country can be changed, and only lasts for the tab before agreeing", async ({ page }) => {
  await page.goto("/support");
  await page.getByLabel("Country").selectOption("Ireland");
  await expect(page.getByRole("link", { name: "Call 112" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Text HELLO to 50808" })).toHaveAttribute(
    "href",
    "sms:50808?body=HELLO",
  );
  await expect(page.getByText("NHS 111")).toHaveCount(0);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 1]);

  await page.goto("/professional-help");
  await expect(page.getByLabel("Country")).toHaveValue("ie");
  await expect(page.getByRole("heading", { name: "Your doctor" })).toBeVisible();
  await page.getByLabel("Country").selectOption("United Kingdom");
  await expect(page.getByRole("heading", { name: "NHS talking therapies" })).toBeVisible();
});

test("changing the country leaves saved results where they are", async ({ page }) => {
  await startWithResults(page, []);
  await page.goto("/support");
  await page.getByLabel("Country").selectOption("Canada");
  await expect(page.getByRole("link", { name: "Open canada.ca" })).toBeVisible();
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([1, 0]);
});

for (const way of ["button", "keyboard"] as const) {
  test(`someone can leave quickly with the ${way}`, async ({ page }) => {
    await page.route("https://www.bbc.co.uk/**", (route) =>
      route.fulfill({ contentType: "text/html", body: "<title>Weather</title><h1>Weather</h1>" }),
    );
    await page.goto("/growth");
    await page.goto("/support");
    await expect(page.getByLabel("Country")).toBeEnabled();
    if (way === "button") {
      await page.getByRole("link", { name: "Leave this page" }).click();
    } else {
      // Typing a capital letter must not count.
      await page.keyboard.press("Shift+A");
      await page.keyboard.press("Shift");
      await page.keyboard.press("Shift");
      await expect(page).toHaveURL(/\/support$/);
      await page.keyboard.press("Shift");
    }
    await expect(page).toHaveURL("https://www.bbc.co.uk/weather");
    await page.goBack();
    await expect(page).toHaveURL(/\/growth$/);
  });
}

test("worrying words bring up phone numbers without blocking anything", async ({ page }) => {
  await startWithResults(page, []);
  await page.goto("/growth/journal");
  const box = page.getByLabel("Your entry");
  const note = page.getByRole("status").filter({ hasText: "Support is there if you’d like it" });
  await box.fill("It hit me that I was unfair.");
  await page.waitForTimeout(1500);
  await expect(note).toHaveCount(0);

  await box.fill("I shouted again. I hate myself for it.");
  await expect(note).toContainText("You don’t have to deal with that alone");
  await expect(note.getByRole("link", { name: "116 123" })).toBeVisible();

  await box.fill("Some days I don’t want to be here any more.");
  await expect(note).toContainText("If you’re thinking about ending your life");
  await expect(note).toBeVisible();
  await expect(note.getByRole("link", { name: "116 123" })).toHaveAttribute("href", "tel:116123");
  await expect(note).toContainText("nobody else sees it");
  await expect(box).toHaveValue("Some days I don’t want to be here any more.");

  await box.fill("He hits me when he drinks.");
  await expect(note.getByRole("link", { name: "0808 2000 247" })).toBeVisible();
  await note.getByRole("button", { name: "Hide this note" }).click();
  await expect(note).toHaveCount(0);
  await page.getByRole("button", { name: "Save this entry" }).click();
  await expect(page.getByRole("listitem").filter({ hasText: "He hits me" })).toBeVisible();
});

test("the check-in answer “I’d like to talk to someone” shows who to call", async ({ page }) => {
  await startWithResults(page, []);
  await page.goto("/growth/check-in");
  await page.getByRole("group", { name: "How are you doing right now?" }).getByRole("radio").last().check();
  await expect(page.getByRole("link", { name: "116 123" })).toBeVisible();
});
