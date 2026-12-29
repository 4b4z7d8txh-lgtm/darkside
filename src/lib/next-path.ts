import type { Route } from "next";

/** Pages that ask for consent first. A journal question may come along. */
const GATED = /^\/(?:360|(?:assess|growth)(?:\/[a-z0-9-]+){0,2}(?:\?prompt=[a-z-]+)?)$/;

/** Where to go after agreeing to the terms. Anything but a page of ours leads to the start. */
export function safeNext(value: string | string[] | undefined): Route {
  return typeof value === "string" && GATED.test(value) ? (value as Route) : "/assess";
}
