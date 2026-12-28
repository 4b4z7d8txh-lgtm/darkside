"use client";

import type { Route } from "next";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { ScoreBand } from "@/components/results/score-band";
import { getConstruct, getScaleNote } from "@/content";
import { useScoreNumber } from "@/i18n/use-score-number";
import { directionOf, type LatestScore, type ScaleEnd } from "@/lib/impact/patterns";
import { summariseLevel } from "@/lib/results/reading";

/** One scale beside a pattern: where the score sits, and whether that goes with the pattern. */
export function ScoreRow({ score, end }: { score: LatestScore; end: ScaleEnd }) {
  const t = useTranslations("Impact");
  const levels = useTranslations("Results.level");
  const number = useScoreNumber();
  const { scale, result } = score;
  const note = getScaleNote(scale.construct);
  return (
    <>
      <Link href={`/results/${result.id}` as Route} className="link font-semibold">
        {getConstruct(scale.construct).title}
      </Link>
      {scale.reading ? (
        <p>
          <strong className="font-bold">{levels(summariseLevel(scale.reading))}</strong>
          <br />
          {t(`direction.${directionOf(scale.reading, end)}`)}
        </p>
      ) : (
        <p>
          {t("noComparison", {
            raw: number(scale.raw, scale.digits),
            min: number(scale.min, scale.digits),
            max: number(scale.max, scale.digits),
          })}
        </p>
      )}
      <ScoreBand scale={scale} compact />
      {note ? <p className="text-muted">{note}</p> : null}
    </>
  );
}
