import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { PrismaClient } from "@/generated/prisma/client";
import { testDatabase } from "../support/database";

type Handler = (request: Request) => Promise<Response>;
let api: Record<"round" | "close" | "invitation" | "answers", Record<string, Handler>>;
let db: PrismaClient;
let close: () => Promise<void>;

beforeAll(async () => {
  const database = await testDatabase();
  ({ db, close } = database);
  vi.stubEnv("DATABASE_URL", database.url);
  api = {
    round: { ...(await import("@/app/api/round/route")) },
    close: { ...(await import("@/app/api/round/close/route")) },
    invitation: { ...(await import("@/app/api/round/invitation/route")) },
    answers: { ...(await import("@/app/api/round/answers/route")) },
  };
});
afterAll(async () => {
  vi.unstubAllEnvs();
  await (await (await import("@/lib/round/db")).getDb())?.$disconnect();
  await close();
});
beforeEach(() => db.round.deleteMany());

let visitor = 0;
/** Every test is a different visitor, so the limits of one don't touch the next. */
beforeEach(() => {
  visitor += 1;
});

async function call(
  route: keyof typeof api,
  method: string,
  options: { key?: string; body?: unknown; headers?: Record<string, string> } = {},
) {
  const handler = api[route][method];
  if (!handler) throw new Error(`${route} has no ${method}.`);
  const response = await handler(
    new Request(`http://localhost/api/${route}`, {
      method,
      headers: {
        "x-forwarded-for": `203.0.113.${visitor}`,
        ...(options.key ? { authorization: `Bearer ${options.key}` } : {}),
        ...(options.body === undefined ? {} : { "content-type": "application/json" }),
        ...options.headers,
      },
      body:
        options.body === undefined || typeof options.body === "string"
          ? options.body
          : JSON.stringify(options.body),
    }),
  );
  expect(response.headers.get("cache-control")).toBe("no-store");
  return { status: response.status, body: await response.json() };
}

const totals = (value: number) => ({
  totals: { morality: value, altruism: value, cooperation: value, modesty: value, sympathy: null },
});

describe("a round over the API", () => {
  it("runs from start to averages", async () => {
    const created = await call("round", "POST");
    expect(created.status).toBe(201);
    const { ownerKey, linkKey } = created.body;

    expect((await call("invitation", "GET", { key: linkKey })).body).toEqual({ state: "open" });
    for (const value of [20, 16, 9]) {
      const sent = await call("answers", "POST", { key: linkKey, body: totals(value) });
      expect(sent.status).toBe(201);
    }
    expect((await call("round", "GET", { key: ownerKey })).body).toMatchObject({
      open: true,
      answered: 3,
      averages: null,
    });

    // (20 + 16 + 9) / 3 = 15, over 4 statements = 3.75, rounded to 3.8.
    const averages = {
      morality: 3.8,
      altruism: 3.8,
      cooperation: 3.8,
      modesty: 3.8,
      sympathy: null,
    };
    expect(await call("close", "POST", { key: ownerKey })).toEqual({
      status: 200,
      body: { answered: 3, averages },
    });
    expect((await call("invitation", "GET", { key: linkKey })).body).toEqual({ state: "ended" });
    expect(await call("answers", "POST", { key: linkKey, body: totals(8) })).toEqual({
      status: 410,
      body: { problem: "ended" },
    });

    expect((await call("round", "DELETE", { key: ownerKey })).body).toEqual({ done: true });
    expect((await call("round", "GET", { key: ownerKey })).status).toBe(410);
    expect(await db.round.count()).toBe(0);
  });

  it("won't close early", async () => {
    const { ownerKey, linkKey } = (await call("round", "POST")).body;
    await call("answers", "POST", { key: linkKey, body: totals(8) });
    expect(await call("close", "POST", { key: ownerKey })).toEqual({
      status: 409,
      body: { problem: "too-few" },
    });
  });

  it("takes answers back with the code", async () => {
    const { ownerKey, linkKey } = (await call("round", "POST")).body;
    const { code } = (await call("answers", "POST", { key: linkKey, body: totals(8) })).body;
    const typed = code.toLowerCase().replaceAll("-", "");
    expect((await call("answers", "DELETE", { key: typed })).body).toEqual({ done: true });
    expect((await call("answers", "DELETE", { key: typed })).status).toBe(410);
    expect((await call("round", "GET", { key: ownerKey })).body.answered).toBe(0);
  });

  it("refuses answers this form can't produce", async () => {
    const { linkKey } = (await call("round", "POST")).body;
    const wrong: unknown[] = [
      totals(21),
      totals(3),
      totals(8.5),
      { totals: { morality: 8 } },
      { totals: {} },
      { ...totals(8), comment: "They shout at me." },
      "not json",
      `{"totals":${" ".repeat(3000)}{}}`,
    ];
    for (const body of wrong) {
      expect(await call("answers", "POST", { key: linkKey, body })).toEqual({
        status: 400,
        body: { problem: "invalid" },
      });
    }
    const asText = { "content-type": "text/plain" };
    expect(
      (await call("answers", "POST", { key: linkKey, body: totals(8), headers: asText })).status,
    ).toBe(400);
    expect(await db.answer.count()).toBe(0);
  });

  it("says no without a key", async () => {
    expect((await call("round", "GET")).status).toBe(410);
    expect((await call("round", "DELETE")).status).toBe(400);
    expect((await call("close", "POST")).status).toBe(410);
    expect((await call("invitation", "GET")).status).toBe(400);
    expect((await call("answers", "POST", { body: totals(8) })).status).toBe(400);
    expect((await call("answers", "DELETE", { key: "nonsense" })).status).toBe(400);
  });

  it("turns other sites away", async () => {
    const other = { "sec-fetch-site": "cross-site" };
    expect((await call("round", "POST", { headers: other })).status).toBe(403);
    const own = { "sec-fetch-site": "same-origin" };
    expect((await call("round", "POST", { headers: own })).status).toBe(201);
  });

  it("slows one visitor down, and nobody else", async () => {
    const replies = [];
    for (let i = 0; i < 11; i += 1) replies.push((await call("round", "POST")).status);
    expect(replies).toEqual([...Array(10).fill(201), 429]);
    visitor += 1;
    expect((await call("round", "POST")).status).toBe(201);
  });

  it("keeps requests out of the log when something breaks", async () => {
    const { linkKey } = (await call("round", "POST")).body;
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    await db.$executeRawUnsafe(`ALTER TABLE "Answer" RENAME TO "Away"`);
    try {
      expect(await call("answers", "POST", { key: linkKey, body: totals(8) })).toEqual({
        status: 500,
        body: { problem: "failed" },
      });
      expect(log).toHaveBeenCalledOnce();
      expect(JSON.stringify(log.mock.calls)).not.toContain(linkKey);
    } finally {
      await db.$executeRawUnsafe(`ALTER TABLE "Away" RENAME TO "Answer"`);
      log.mockRestore();
    }
  });
});
