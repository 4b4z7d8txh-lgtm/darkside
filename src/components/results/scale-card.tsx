"use client";

import { useFormatter, useTranslations } from "next-intl";
import { Card } from "@/components/ui/card";
import { getConstruct } from "@/content";
import type { Citations, InstrumentSummary } from "@/lib/instruments/registry";
import { inHundred, summariseLevel, type ScaleResult } from "@/lib/results/reading";
import { Interpretation } from "./interpretation";
import { ScoreBand } from "./score-band";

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
  const format = useFormatter();
  const text = getConstruct(scale.construct);
  const { reading, raw } = scale;
  const number = (value: number) =>
    format.number(value, { minimumFractionDigits: 1, maximumFractionDigits: 1 });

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
              raw: number(raw),
              min: number(scale.min),
              max: number(scale.max),
            })}{" "}
            {reading
              ? t("percentile", {
                  value: inHundred(reading.percentile),
                  low: inHundred(reading.percentileLow),
                  high: inHundred(reading.percentileHigh),
                })
              : t("noNorms")}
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
