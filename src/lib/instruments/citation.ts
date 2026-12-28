import type { Reference } from "./schema";

const INITIALS = /^(?:\p{Lu}\.[ -]?)+$/u;

/** Surnames from "Vize, C. E., & Lynam, D. R.". */
export function surnames(authors: string): string[] {
  return authors
    .split(/,\s*/)
    .map((part) => part.replace(/^&\s*/, "").trim())
    .filter((part) => part && !INITIALS.test(part));
}

/** "Vize & Lynam, 2021" or "Moshagen et al., 2018". */
export function shortCitation(reference: Pick<Reference, "authors" | "year">): string {
  const [first, second, third] = surnames(reference.authors);
  const names = third ? `${first} et al.` : second ? `${first} & ${second}` : first;
  return `${names}, ${reference.year}`;
}

/** Where a reference can be looked up. */
export function referenceUrl(reference: Pick<Reference, "doi" | "url">): string | undefined {
  return reference.doi ? `https://doi.org/${reference.doi}` : reference.url;
}
