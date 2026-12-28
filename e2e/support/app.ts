import { expect, type Page } from "@playwright/test";

/** Read the terms and agree to them through the real page. */
export async function agree(page: Page, next = "/assess") {
  await page.goto(`/start?next=${encodeURIComponent(next)}`);
  const boxes = page.getByRole("checkbox");
  await expect(boxes).toHaveCount(3);
  for (const box of await boxes.all()) await box.check();
  await page.getByRole("button", { name: "Agree and continue" }).click();
  await page.waitForURL(`**${next}`);
}

/** Answer every prompt on every page, obeying attention checks, until results appear. */
export async function answerEverything(page: Page, answer: (statement: string) => number) {
  const heading = page.getByRole("heading", { level: 1, name: /^Statements/ });
  for (;;) {
    const title = await heading.textContent();
    for (const group of await page.getByRole("group").all()) {
      const statement = (await group.locator("legend").textContent()) ?? "";
      const wanted = /choose (\d)/i.exec(statement)?.[1];
      const value = wanted ? Number(wanted) : answer(statement);
      await group.getByRole("radio").nth(value - 1).check();
    }
    const finish = page.getByRole("button", { name: "See my results" });
    if (await finish.isVisible()) {
      await finish.click();
      await page.waitForURL(/\/results\/[0-9a-f-]{36}$/);
      return;
    }
    await page.getByRole("button", { name: "Next" }).click();
    await expect(heading).not.toHaveText(title ?? "");
  }
}

export const readStore = (page: Page, mode: "live" | "demo" = "live") =>
  page.evaluate(
    (key) => window.localStorage.getItem(key) ?? window.sessionStorage.getItem(key),
    `mirror:${mode}`,
  );
