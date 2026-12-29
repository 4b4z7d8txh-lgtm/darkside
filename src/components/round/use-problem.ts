import { useTranslations } from "next-intl";
import type { Problem } from "@/lib/round/api";

/** What to tell people when a request about a round fails. */
export function useProblem(): (problem: Problem) => string {
  const t = useTranslations("Round.problem");
  return (problem) =>
    problem === "offline" || problem === "slow-down" || problem === "off"
      ? t(problem)
      : t("failed");
}
