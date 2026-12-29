import { useTranslations } from "next-intl";
import { BandKey } from "@/components/results/band-key";
import { ScoreBand } from "@/components/results/score-band";
import { Card } from "@/components/ui/card";
import { getConstruct } from "@/content";
import { useScoreNumber } from "@/i18n/use-score-number";
import type { InstrumentSummary } from "@/lib/instruments/registry";
import { inHundred, readResult, summariseLevel } from "@/lib/results/reading";

/** 24 points on the seven statements about self-regard in the SD4. Nobody's real answers. */
const EXAMPLE = { subscaleId: "narcissism", raw: 24 / 7, answered: 7, total: 7 };

/** A made-up score, drawn and worded the way a real one would be. */
export function ExampleResult({ instrument }: { instrument: InstrumentSummary }) {
  const t = useTranslations("Home.example");
  const results = useTranslations("Results");
  const number = useScoreNumber();
  const [scale] = readResult({ scores: [EXAMPLE] }, instrument);
  if (!scale?.reading || scale.raw === null) return null;
  const { reading, raw, min, max, digits } = scale;
  const text = getConstruct(scale.construct);
  return (
    <Card className="shadow-xl shadow-ink/5">
      <p className="mb-4 inline-block rounded-full bg-brand-soft px-3 py-0.5 text-sm font-semibold">
        {t("label")}
      </p>
      <p className="text-2xl font-bold">{text.title}</p>
      <p className="mt-1 text-muted">{text.summary}</p>
      <p className="mt-6 text-lg font-bold">{results(`level.${summariseLevel(reading)}`)}</p>
      <ScoreBand scale={scale} reveal />
      <p className="mt-3 mb-5">
        {t("score", {
          raw: number(raw, digits),
          min,
          max,
          value: inHundred(reading.percentile),
          low: inHundred(reading.percentileLow),
          high: inHundred(reading.percentileHigh),
        })}
      </p>
      <div className="-mb-5">
        <BandKey />
      </div>
    </Card>
  );
}
