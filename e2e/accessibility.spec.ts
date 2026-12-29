import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { breakPages, ownAddress, startWithResults, uuid } from "./support/app";
import { startRichVisit } from "./support/rich-visit";

const RULES = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];

const PATHS = [
  "/",
  "/start",
  "/assess",
  "/assess/sd4",
  "/results",
  `/results/${uuid(5)}`,
  `/results/${uuid(7)}`,
  "/impact",
  "/360",
  "/rate",
  "/growth",
  "/growth/repair",
  "/growth/repair/full-apology",
  "/growth/emotions/cool-down",
  "/growth/journal",
  "/growth/experiments",
  "/growth/check-in",
  "/methods",
  "/privacy",
  "/support",
  "/professional-help",
  "/demo",
  "/no-such-page",
];

async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByText("Loading…")).toHaveCount(0);
  await page.evaluate(() => {
    for (const part of document.querySelectorAll("details")) part.open = true;
  });
}

/** Every axe rule for WCAG 2.2 A and AA. The dark theme only changes colours. */
async function audit(page: Page) {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    // Colours fade when the theme changes. Measure them once they've arrived.
    await page.evaluate(() =>
      Promise.allSettled(document.getAnimations().map((animation) => animation.finished)),
    );
    const axe = new AxeBuilder({ page });
    const { violations } = await (
      colorScheme === "light" ? axe.withTags(RULES) : axe.withRules("color-contrast")
    ).analyze();
    const found = violations.flatMap(({ id, nodes }) =>
      nodes.map(({ target, any }) => {
        const colours = any[0]?.data as { fgColor?: string; bgColor?: string } | undefined;
        const detail = colours?.fgColor ? ` (${colours.fgColor} on ${colours.bgColor})` : "";
        return `${id}: ${target.join(" ")}${detail}`;
      }),
    );
    expect(found, `${page.url()} in ${colorScheme}`).toEqual([]);
  }
}

test.describe("no accessibility problems", () => {
  for (const path of PATHS) {
    test(`on ${path}`, async ({ page }) => {
      await startRichVisit(page);
      await open(page, path);
      await audit(page);
    });
  }

  test("for a first visit without any data", async ({ page }) => {
    for (const path of ["/start", "/assess/sd3", "/results", "/impact", "/growth/journal"]) {
      await open(page, path);
      await audit(page);
    }
  });

  test("while answering, with an error showing", async ({ page }) => {
    await startRichVisit(page);
    await open(page, "/assess/sd4");
    await page.getByRole("button", { name: "Start the questionnaire" }).click();
    await expect(page.getByRole("radio").first()).toBeVisible();
    await page.getByRole("button", { name: "Next" }).click();
    await audit(page);
  });

  test("in an open round and on the page for observers", async ({ page, context }) => {
    test.slow();
    await context.setExtraHTTPHeaders(ownAddress());
    await startWithResults(page, [
      { id: uuid(1), instrumentId: "ipip-impact", day: "2026-06-02", scores: [4, 4, 3, 3, 4] },
    ]);
    await open(page, "/360");
    await page.getByRole("button", { name: "Create the link" }).click();
    await audit(page);
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: "Create the link" }).click();
    const message = await page.getByLabel("Message to send").inputValue();
    await audit(page);

    await page.goto(/\S+\/rate#\S+$/.exec(message)![0]);
    await page.getByRole("button", { name: "Start answering" }).click();
    await expect(page.getByText("Tick this box if that’s true.")).toBeVisible();
    await audit(page);
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: "Start answering" }).click();
    await expect(page.getByRole("radio").first()).toBeVisible();
    await audit(page);
    for (let i = 0; i < 4; i++) {
      for (const group of await page.getByRole("group").all()) {
        await group.getByRole("radio").nth(i).check();
      }
      await page.getByRole("button", { name: i < 3 ? "Next" : "Send my answers" }).click();
    }
    await expect(page.getByRole("heading", { name: /^Thank you/ })).toBeVisible();
    await audit(page);
  });

  test("in the menu, a dialog and a note about support", async ({ page, isMobile }) => {
    await startRichVisit(page);
    await open(page, "/growth/journal");
    if (isMobile) {
      await page.getByRole("button", { name: "Open menu" }).click();
      await audit(page);
      await page.keyboard.press("Escape");
    }
    await page.getByLabel("Your entry").fill("I want to die. He hit me, and I hit him.");
    await expect(page.getByText("Support is there if you’d like it")).toBeVisible();
    await audit(page);
    await page.getByRole("button", { name: "Delete “Entry”" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await audit(page);
  });

  test("in the demo", async ({ page }) => {
    await open(page, "/demo");
    await page.getByRole("button", { name: "Start the demo" }).click();
    await expect(page.getByRole("region", { name: "Demo", exact: true })).toBeVisible();
    await audit(page);
    for (const path of ["/results", "/growth/experiments", "/privacy"]) {
      await open(page, path);
      await audit(page);
    }
  });

  for (const what of ["one page", "everything"] as const) {
    test(`when ${what} fails`, async ({ page }) => {
      await startRichVisit(page);
      await breakPages(page, what);
      await page.goto("/results");
      await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
      await audit(page);
    });
  }

  test("on the terms page with every error showing", async ({ page }) => {
    await open(page, "/start");
    await page.getByRole("button", { name: "Agree and continue" }).click();
    await expect(page.getByRole("checkbox").first()).toBeFocused();
    await audit(page);
  });
});

test.describe("on a small or enlarged screen", () => {
  test.skip(({ isMobile }) => isMobile, "One browser is enough: the width is set here.");

  // 320 pixels is what a 1280 pixel wide window becomes at 400% zoom.
  test("nothing needs sideways scrolling at 320 pixels, even with wider text", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await startRichVisit(page);
    const tooWide: string[] = [];
    const measure = () =>
      page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    for (const path of PATHS) {
      await open(page, path);
      if ((await measure()) > 0) tooWide.push(path);
      // The spacing people may set themselves, from WCAG 1.4.12.
      await page.evaluate(() => {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(
          "* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important } p { margin-bottom: 2em !important }",
        );
        document.adoptedStyleSheets = [sheet];
      });
      if ((await measure()) > 0) tooWide.push(`${path} with wider text`);
    }
    expect(tooWide).toEqual([]);
  });
});

test.describe("with the keyboard only", () => {
  test.skip(({ isMobile }) => isMobile, "Phones have no Tab key.");

  test("every stop is visible, uncovered and in reach", async ({ page }) => {
    await startRichVisit(page);
    for (const path of ["/", "/assess", `/results/${uuid(1)}`, "/growth/check-in", "/support"]) {
      await open(page, path);
      const stops: string[] = [];
      for (;;) {
        await page.keyboard.press("Tab");
        const stop = await page.evaluate(() => {
          const element = document.activeElement;
          if (!element || element === document.body) return null;
          const marked = [element, element.parentElement, element.parentElement?.parentElement].some(
            (node) => {
              if (!node) return false;
              const { outlineStyle, outlineWidth } = getComputedStyle(node);
              return outlineStyle !== "none" && parseFloat(outlineWidth) >= 2;
            },
          );
          const box = element.getBoundingClientRect();
          const top = document.elementFromPoint(
            box.left + Math.min(box.width / 2, 20),
            box.top + box.height / 2,
          );
          const uncovered = Boolean(top && (element.contains(top) || top.contains(element)));
          const name = element.textContent?.trim().slice(0, 40) || element.id || element.tagName;
          return { name, problem: !marked ? "no outline" : uncovered ? null : "covered" };
        });
        if (!stop) break;
        expect(stop.problem, `${path}: “${stop.name}”`).toBeNull();
        stops.push(stop.name);
        expect(stops.length, `${path}: Tab never leaves the page`).toBeLessThan(150);
      }
      expect(stops[0]).toBe("Skip to main content");
      expect(stops.at(-1)).toBe("Professional help");
    }
  });

  test("someone can agree, answer a questionnaire and read the result", async ({ page }) => {
    const tabTo = async (name: string | RegExp, role: "link" | "button" | "checkbox") => {
      const target = page.getByRole(role, { name, exact: typeof name === "string" }).first();
      await expect(target).toBeVisible();
      for (let i = 0; i < 80; i++) {
        if (await target.evaluate((element) => element === document.activeElement)) return;
        await page.keyboard.press("Tab");
      }
      throw new Error(`Tab never reaches ${String(name)}.`);
    };

    await page.goto("/assess/mini-ipip");
    await tabTo("Read and agree", "link");
    await page.keyboard.press("Enter");
    await page.waitForURL("**/start?**");
    for (const name of [/18 or older/, /isn’t a diagnosis/, /saved in this browser/]) {
      await tabTo(name, "checkbox");
      await page.keyboard.press("Space");
    }
    await tabTo("Agree and continue", "button");
    await page.keyboard.press("Enter");
    await page.waitForURL("**/assess/mini-ipip");
    await tabTo("Start the questionnaire", "button");
    await page.keyboard.press("Enter");

    const heading = page.getByRole("heading", { level: 1, name: /^Statements/ });
    const finish = page.getByRole("button", { name: "See my results" });
    for (;;) {
      await expect(heading).toBeFocused();
      const title = (await heading.textContent()) ?? "";
      const groups = await page.getByRole("group").count();
      for (let i = 0; i < groups; i++) {
        await page.keyboard.press("Tab");
        const legend = page.getByRole("group").nth(i);
        const wanted = Number(/choose (\d)/i.exec((await legend.textContent()) ?? "")?.[1] ?? 2);
        await page.keyboard.press("Space");
        for (let step = 1; step < wanted; step++) await page.keyboard.press("ArrowRight");
        await expect(legend.getByRole("radio").nth(wanted - 1)).toBeChecked();
        // The next stop inside a group is the button that takes the answer back, if there is one.
        const inside = await legend.getByRole("button").count();
        for (let step = 0; step < inside; step++) await page.keyboard.press("Tab");
      }
      const last = await finish.isVisible();
      await tabTo(last ? "See my results" : "Next", "button");
      await page.keyboard.press("Enter");
      if (last) break;
      await expect(heading).not.toHaveText(title);
    }
    await page.waitForURL(/\/results\/[0-9a-f-]{36}$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Big Five, short form");
  });
});
