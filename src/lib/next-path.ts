import type { Route } from "next";

/** Where to go after agreeing to the terms. Only questionnaire pages are accepted. */
export function safeNext(value: string | string[] | undefined): Route {
  return typeof value === "string" && /^\/assess(?:\/[a-z0-9-]+)?$/.test(value)
    ? (value as Route)
    : "/assess";
}
