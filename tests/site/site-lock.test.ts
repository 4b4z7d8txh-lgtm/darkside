import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { lockedOut } from "@/lib/site-lock";
import { proxy } from "@/proxy";

const password = "grüne Tasse: 4 Löffel";
const basic = (text: string) => `Basic ${Buffer.from(text, "utf8").toString("base64")}`;

describe("the password for a test version", () => {
  it("lets everyone in when nothing is set, as on your own computer", () => {
    expect(lockedOut(null, {})).toBeNull();
    expect(lockedOut(null, { SITE_PASSWORD: "" })).toBeNull();
  });

  it("asks for the password and accepts it with any user name", () => {
    const settings = { SITE_PASSWORD: password };
    const refused = lockedOut(null, settings);
    expect(refused?.status).toBe(401);
    expect(refused?.headers.get("WWW-Authenticate")).toMatch(/^Basic /);
    expect(refused?.headers.get("Cache-Control")).toBe("no-store");
    expect(lockedOut(basic(`:${password}`), settings)).toBeNull();
    expect(lockedOut(basic(`me:${password}`), settings)).toBeNull();
  });

  it.each([
    basic("me:wrong password"),
    basic(`me:${password} `),
    basic(password.replace(":", "")),
    basic("me:"),
    "Basic ???",
    `Bearer ${password}`,
    "",
  ])("turns away %s", (header) => {
    expect(lockedOut(header, { SITE_PASSWORD: password })?.status).toBe(401);
  });

  it("refuses a password that is too short to protect anything", () => {
    expect(lockedOut(basic("me:short"), { SITE_PASSWORD: "short" })?.status).toBe(503);
  });

  it("stays shut on Vercel until the owner decides", () => {
    expect(lockedOut(null, { VERCEL: "1" })?.status).toBe(503);
    expect(lockedOut(null, { VERCEL: "1", SITE_PUBLIC: "no" })?.status).toBe(503);
    expect(lockedOut(null, { VERCEL: "1", SITE_PUBLIC: "yes" })).toBeNull();
    expect(lockedOut(null, { VERCEL: "1", SITE_PUBLIC: "yes", SITE_PASSWORD: password })?.status).toBe(
      401,
    );
  });
});

describe("every page request", () => {
  afterEach(() => vi.unstubAllEnvs());
  const ask = (headers: Record<string, string>) =>
    proxy(new NextRequest("http://localhost/assess/sd3", { headers }));

  it("can't get around the password by claiming to be a prefetch", () => {
    vi.stubEnv("SITE_PASSWORD", password);
    expect(ask({ purpose: "prefetch" }).status).toBe(401);
    expect(ask({ "next-router-prefetch": "1" }).status).toBe(401);
  });

  it("gets the security policy once the password is right", () => {
    vi.stubEnv("SITE_PASSWORD", password);
    const response = ask({ authorization: basic(`me:${password}`) });
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Security-Policy")).toContain("'nonce-");
  });
});
