import { phraseRules } from "@/content/en-GB/support-phrases";
import type { SupportTopic } from "@/lib/instruments/schema";

/**
 * Which kinds of support may fit something a person is writing. Runs in the browser. The
 * answer isn't saved, sent or shown to anyone else.
 */
export function topicsInText(text: string): SupportTopic[] {
  const plain = text
    .toLowerCase()
    .replaceAll(/[\u2018\u2019\u02bc`]/g, "'")
    .replaceAll(/\s+/g, " ")
    .trim();
  if (plain === "") return [];
  const topics = phraseRules
    .filter(({ ignore, find }) => {
      const rest = ignore.reduce((current, pattern) => current.replaceAll(pattern, " "), plain);
      return find.some((pattern) => pattern.test(rest));
    })
    .map((rule) => rule.topic);
  // Both lead to the same numbers, and the clearer words matter more.
  return topics.includes("self-harm") ? topics.filter((topic) => topic !== "distress") : topics;
}
