/** Add a language here, then supply messages/<locale>.json and src/content/<locale>/. */
export const LOCALES = ["en-GB"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en-GB";
