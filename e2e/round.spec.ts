import { expect, test, type Browser, type BrowserContext, type Page } from "@playwright/test";
import { acceptTerms, ownAddress, readStore, startWithResults, uuid } from "./support/app";

/** Scores for honesty, helpfulness, cooperation, modesty and sympathy, one statement each. */
const OWN = { id: uuid(1), instrumentId: "ipip-impact", day: "2026-06-02", scores: [4, 4, 3, 3, 4] };

test.beforeEach(({ context }) => context.setExtraHTTPHeaders(ownAddress()));

const guests: BrowserContext[] = [];
test.afterEach(async () => {
  await Promise.all(guests.splice(0).map((guest) => guest.close()));
});

async function visitor(browser: Browser): Promise<Page> {
  const context = await browser.newContext({ locale: "en-GB", extraHTTPHeaders: ownAddress() });
  guests.push(context);
  return context.newPage();
}

/** Start a round as someone with their own answers. Returns the link from the message. */
async function startRound(page: Page): Promise<string> {
  await startWithResults(page, [OWN]);
  await page.goto("/360");
  await page.getByRole("checkbox", { name: /only ask adults who can freely say no/ }).check();
  await page.getByRole("button", { name: "Create the link" }).click();
  const message = page.getByLabel("Message to send");
  await expect(message).toBeVisible();
  const link = /\S+\/rate#\S+$/.exec(await message.inputValue())?.[0];
  expect(link).toBeTruthy();
  return link!;
}

async function openForm(page: Page, link: string) {
  await page.goto(link);
  await page.getByRole("checkbox", { name: /answering because I want to/ }).check();
  await page.getByRole("button", { name: "Start answering" }).click();
}

/** Answer all statements and send them. */
async function answer(page: Page, choose: (statement: string) => number | null) {
  const heading = page.getByRole("heading", { level: 1, name: /^Statements/ });
  const send = page.getByRole("button", { name: "Send my answers" });
  for (;;) {
    const title = (await heading.textContent()) ?? "";
    let skipped = false;
    for (const group of await page.getByRole("group").all()) {
      const value = choose((await group.locator("legend").textContent()) ?? "");
      if (value === null) skipped = true;
      else await group.getByRole("radio").nth(value - 1).check();
    }
    const last = await send.isVisible();
    await (last ? send : page.getByRole("button", { name: "Next" })).click();
    if (skipped) await page.getByRole("button", { name: "Continue without answering" }).click();
    if (last) return;
    await expect(heading).not.toHaveText(title);
  }
}

/** Kind about helping others, harsh about everything that sounds like fighting. */
const mixed = (value: number) => (statement: string) =>
  /yells|insults|gets back|loves a good fight/i.test(statement) ? 5 : value;

/** Skips the pages, for tests that only need some answers to be there. */
async function send(page: Page, link: string, value = 12) {
  const response = await page.request.post("/api/round/answers", {
    headers: { ...ownAddress(), Authorization: `Bearer ${link.split("#")[1]}` },
    data: {
      totals: { morality: value, altruism: value, cooperation: value, modesty: value, sympathy: value },
    },
  });
  return response.status();
}

const ownerKey = async (page: Page): Promise<string> =>
  JSON.parse((await readStore(page)) ?? "").rounds[0].ownerKey;

const onServer = async (page: Page, key: string): Promise<number> => {
  const response = await page.request.get("/api/round", {
    headers: { ...ownAddress(), Authorization: `Bearer ${key}` },
  });
  return response.status();
};

test("the terms and the own answers come first", async ({ page }) => {
  await page.goto("/360");
  await page.getByRole("link", { name: "Read and agree" }).click();
  await page.waitForURL("**/start?**");
  await acceptTerms(page);
  await page.waitForURL("**/360");
  await page.getByRole("link", { name: "Rate yourself" }).click();
  await page.waitForURL("**/assess/ipip-impact");
});

test("three people answer, and the averages come out next to the own scores", async ({
  page,
  browser,
}) => {
  test.slow();
  const link = await startRound(page);
  await expect(page.getByRole("heading", { name: "Your open round" })).toBeFocused();
  await expect(page.getByText("Nobody has answered yet. There’s room for 5 more.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Close the round" })).toHaveCount(0);

  const requests: { url: string; body: string | null }[] = [];
  for (const value of [2, 2, 3]) {
    const guest = await visitor(browser);
    guest.on("request", (request) =>
      requests.push({ url: request.url(), body: request.postData() }),
    );
    await openForm(guest, link);
    await answer(guest, mixed(value));
    await expect(
      guest.getByRole("heading", { name: "Thank you, your answers are in" }),
    ).toBeFocused();
    expect(await guest.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
  }
  // The key never shows up in an address, and only five totals are sent.
  const key = link.split("#")[1]!;
  expect(requests.filter(({ url }) => url.includes(key))).toEqual([]);
  const sent = requests.filter(({ body }) => body);
  expect(sent).toHaveLength(3);
  expect(JSON.parse(sent[0]!.body!)).toEqual({
    totals: {
      morality: expect.any(Number),
      altruism: expect.any(Number),
      cooperation: expect.any(Number),
      modesty: expect.any(Number),
      sympathy: expect.any(Number),
    },
  });

  await page.getByRole("button", { name: "Check for new answers" }).click();
  await expect(page.getByText("3 people have answered. There’s room for 2 more.")).toBeVisible();
  const server = await ownerKey(page);
  await page.getByRole("button", { name: "Close the round" }).click();
  const dialog = page.getByRole("dialog", { name: "Close the round now?" });
  await dialog.getByRole("button", { name: "Close it and see the averages" }).click();

  await expect(page.getByRole("heading", { name: "How others see you" })).toBeFocused();
  await expect(page.getByText(/^Average of 3 people/)).toBeVisible();
  const row = page.getByRole("listitem").filter({
    has: page.getByRole("heading", { name: "Keeping the peace", exact: true }),
  });
  await expect(row).toContainText(/You 3\.0, others \d(\.\d)?, on a scale from 1 to 5\./);
  // Nothing is left on the server, and the key to it is gone here too.
  await expect.poll(() => ownerKey(page)).toBeNull();
  expect(await onServer(page, server)).toBe(410);

  const late = await visitor(browser);
  await late.goto(link);
  await expect(late.getByRole("heading", { name: "This round is over" })).toBeVisible();

  await page.getByRole("button", { name: "Delete this result" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Delete it" }).click();
  await expect(page.getByText("The result is deleted.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "How others see you" })).toHaveCount(0);
});

test("the promise has to be made before there is a link", async ({ page }) => {
  await startWithResults(page, [OWN]);
  await page.goto("/360");
  await page.getByRole("button", { name: "Create the link" }).click();
  await expect(page.getByText("Tick this box if you agree.")).toBeVisible();
  await expect(page.getByRole("checkbox")).toBeFocused();
});

test("answers can be taken back, straight away or later with the code", async ({
  page,
  browser,
}) => {
  const link = await startRound(page);
  const guest = await visitor(browser);
  await openForm(guest, link);
  await answer(guest, mixed(4));
  await guest.getByRole("button", { name: "Take back my answers" }).click();
  await expect(guest.getByRole("heading", { name: "Your answers are deleted" })).toBeFocused();
  await page.getByRole("button", { name: "Check for new answers" }).click();
  await expect(page.getByText("Nobody has answered yet.")).toBeVisible();

  await guest.reload();
  await openForm(guest, link);
  await answer(guest, mixed(4));
  const code = await guest.getByText(/^([0-9A-Z]{4}-){3}[0-9A-Z]{4}$/).textContent();
  await page.getByRole("button", { name: "Check for new answers" }).click();
  await expect(page.getByText("One person has answered.")).toBeVisible();

  await guest.goto("/rate");
  await expect(guest.getByRole("heading", { name: "This link isn’t complete" })).toBeVisible();
  await guest.getByText("Take back answers you sent earlier").click();
  const box = guest.getByLabel("Your code");
  await box.fill("7K2M");
  await guest.getByRole("button", { name: "Delete my answers" }).click();
  await expect(guest.getByText("That isn’t a whole code.")).toBeVisible();
  await box.fill("0000 0000 0000 0000");
  await guest.getByRole("button", { name: "Delete my answers" }).click();
  await expect(guest.getByText("We found no answers for this code.")).toBeVisible();
  await box.fill(code!.toLowerCase().replaceAll("-", " "));
  await guest.getByRole("button", { name: "Delete my answers" }).click();
  await expect(guest.getByRole("heading", { name: "Your answers are deleted" })).toBeVisible();
  await page.getByRole("button", { name: "Check for new answers" }).click();
  await expect(page.getByText("Nobody has answered yet.")).toBeVisible();
});

test("observers hear about identical answers, gaps and failed sending", async ({
  page,
  browser,
}) => {
  const link = await startRound(page);
  const guest = await visitor(browser);
  await guest.goto(link);
  await guest.getByRole("button", { name: "Start answering" }).click();
  await expect(guest.getByText("Tick this box if that’s true.")).toBeVisible();

  await openForm(guest, link);
  await answer(guest, () => 3);
  await expect(guest.getByRole("heading", { name: "All your answers are the same" })).toBeFocused();
  await guest.route("**/api/round/answers", (route) => route.abort());
  await guest.getByRole("button", { name: "Send them anyway" }).click();
  await expect(guest.getByRole("heading", { name: "Your answers weren’t sent" })).toBeFocused();
  await expect(guest.getByText("We couldn’t reach the server.")).toBeVisible();
  await guest.unroute("**/api/round/answers");
  await guest.getByRole("button", { name: "Try again" }).click();
  await expect(guest.getByRole("heading", { name: "Thank you, your answers are in" })).toBeVisible();

  const second = await visitor(browser);
  await openForm(second, link);
  await answer(second, () => null);
  await expect(second.getByRole("heading", { name: "There’s nothing to add up yet" })).toBeFocused();
  await second.getByRole("button", { name: "Go back to the statements" }).click();
  await expect(second.getByRole("heading", { name: "Statements 1 to 6 of 20" })).toBeVisible();
});

test("a round takes five answers and no more", async ({ page, browser }) => {
  const link = await startRound(page);
  for (let i = 0; i < 5; i++) expect(await send(page, link)).toBe(201);
  expect(await send(page, link)).toBe(409);
  await page.reload();
  await expect(
    page.getByText("5 people have answered. That’s as many as a round takes."),
  ).toBeVisible();
  const guest = await visitor(browser);
  await guest.goto(link);
  await expect(guest.getByRole("heading", { name: "This round is full" })).toBeVisible();
});

test("a deleted round is gone everywhere", async ({ page, browser }) => {
  const link = await startRound(page);
  expect(await send(page, link)).toBe(201);
  const key = await ownerKey(page);
  await page.getByRole("button", { name: "Delete the round" }).click();
  const dialog = page.getByRole("dialog", { name: "Delete this round?" });
  await dialog.getByRole("button", { name: "Delete the round" }).click();
  await expect(page.getByText("The round and its answers are deleted.")).toBeVisible();
  expect(await onServer(page, key)).toBe(410);
  const guest = await visitor(browser);
  await guest.goto(link);
  await expect(guest.getByRole("heading", { name: "This round is over" })).toBeVisible();
});

test("deleting everything includes the round on the server", async ({ page }) => {
  await startRound(page);
  const key = await ownerKey(page);
  await page.goto("/privacy");
  await expect(page.getByText("1 round of the 360° mirror")).toBeVisible();

  // Without the server nothing is deleted, because the only key to the round is here.
  await page.route("**/api/round", (route) => route.abort());
  await page.getByRole("button", { name: "Delete everything" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Your open 360° round and the answers in it");
  await dialog.getByRole("button", { name: "Delete everything" }).click();
  await expect(page.getByText(/We couldn’t reach the server, so your open/)).toBeVisible();
  expect(await ownerKey(page)).toBe(key);

  await page.unroute("**/api/round");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByText("Everything is deleted.")).toBeVisible();
  expect(await onServer(page, key)).toBe(410);
  expect(await readStore(page)).toBeNull();
});

test("someone who keeps data for one tab is warned about losing the round", async ({ page }) => {
  await startWithResults(page, [OWN]);
  await page.goto("/privacy");
  await page.getByRole("radio", { name: /Until I close this tab/ }).check();
  await page.goto("/360");
  await expect(page.getByText(/forgets everything when you close this tab/)).toBeVisible();
});

test("a round that ended on the server ends here too", async ({ page }) => {
  await startRound(page);
  const key = await ownerKey(page);
  await page.request.delete("/api/round", {
    headers: { ...ownAddress(), Authorization: `Bearer ${key}` },
  });
  await page.reload();
  await expect(page.getByText("Your round is over")).toBeVisible();
  await expect(page.getByRole("button", { name: "Create the link" })).toBeVisible();
});
