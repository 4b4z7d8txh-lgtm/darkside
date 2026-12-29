import { useTranslations } from "next-intl";
import { getConstruct } from "@/content";
import { useScoreNumber } from "@/i18n/use-score-number";
import type { Comparison } from "@/lib/round/compare";
import { MIN_ANSWERS } from "@/lib/round/rules";
import { GapBand } from "./gap-band";

/** Scores and averages with one decimal, the same way everywhere on the page. */
const DIGITS = 1;

function useSentence() {
  const t = useTranslations("Round.result");
  const number = useScoreNumber();
  return ({ own, others, min, max, gap }: Comparison): string => {
    const mine = own?.raw ?? null;
    if (others === null) {
      return mine === null
        ? t("neither")
        : t("noOthers", { min: MIN_ANSWERS, own: number(mine, DIGITS) });
    }
    if (mine === null) return t("noOwn", { others: number(others, DIGITS) });
    const scores = t("scores", {
      own: number(mine, DIGITS),
      others: number(others, DIGITS),
      min,
      max,
    });
    return gap ? `${scores} ${t(`gap.${gap}`)}` : scores;
  };
}

/** One entry for each habit: both scores in words, then drawn on the same scale. */
export function ComparisonList({
  rows,
  headingLevel: Heading = "h3",
}: {
  rows: Comparison[];
  headingLevel?: "h3" | "h4";
}) {
  const sentence = useSentence();
  return (
    <ul className="divide-y divide-line">
      {rows.map((row) => (
        <li key={row.construct} className="py-5 first:pt-0 last:pb-0">
          <Heading className="text-lg font-bold">{getConstruct(row.construct).title}</Heading>
          <p className="mt-0.5">{sentence(row)}</p>
          <GapBand row={row} />
        </li>
      ))}
    </ul>
  );
}
