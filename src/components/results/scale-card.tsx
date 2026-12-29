"use client";

import { useTranslations } from "next-intl";
import { Card } from "@/components/ui/card";
import { getConstruct } from "@/content";
import { useScoreNumber } from "@/i18n/use-score-number";
import type { ScoreReading } from "@/lib/instruments/interpret";
import type { Citations, InstrumentSummary } from "@/lib/instruments/registry";
import { inHundred, summariseLevel, type ScaleResult } from "@/lib/results/reading";
import { Interpretation } from "./interpretation";
import { ScoreBand } from "./score-band";

/** The position in the group and its likely range. At the very ends the range has no width left. */
function position(reading: ScoreReading) {
  const low = inHundred(reading.percentileLow);
  const high = inHundred(reading.percentileHigh);
  const value = inHundred(reading.percentile);
  return { value, low, high, band: low === high ? "narrow" : "wide" };
}

export function ScaleCard({
  scale,
  instrument,
  citations,
}: {
  scale: ScaleResult;
  instrument: InstrumentSummary;
  citations: Citations;
}) {
  const t = useTranslations("Results");
  const number = useScoreNumber();
  const text = getConstruct(scale.construct);
  const { reading, raw, digits } = scale;

  return (
    <Card>
      <h3 className="text-xl font-bold">{text.title}</h3>
      <p className="text-muted">{t("researchTerm", { term: text.term })}</p>
      <p className="mt-3">{text.summary}</p>

      {raw === null ? (
        <p className="mt-4 font-semibold">
          {t("notScored", { answered: scale.answered, total: scale.total })}
        </p>
      ) : (
        <>
          {reading ? (
            <p className="mt-4 text-lg font-bold">{t(`level.${summariseLevel(reading)}`)}</p>
          ) : null}
          <ScoreBand scale={scale} />
          <p className="mt-2">
            {t("rawScore", {
              raw: number(raw, digits),
              min: number(scale.min, digits),
              max: number(scale.max, digits),
            })}{" "}
            {reading ? t("percentile", position(reading)) : t("noNorms")}
          </p>
          {reading ? (
            <p className="mt-2 text-muted">
              {t("comparedWith", { group: reading.norm.sample.label, n: reading.norm.n })}
            </p>
          ) : null}
          <Interpretation
            scale={scale}
            text={text}
            instrument={instrument}
            citations={citations}
          />
        </>
      )}
    </Card>
  );
}
