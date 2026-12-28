import type { Route } from "next";

/** Main navigation, shown in the header on every page. */
export const NAV_ITEMS = [
  { href: "/assess", label: "assess" },
  { href: "/results", label: "results" },
  { href: "/impact", label: "impact" },
  { href: "/growth", label: "growth" },
] as const satisfies { href: Route; label: string }[];
