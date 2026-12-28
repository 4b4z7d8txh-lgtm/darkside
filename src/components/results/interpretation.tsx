"use client";

import { useFormatter, useTranslations } from "next-intl";
import { Disclosure } from "@/components/ui/disclosure";
import type { ConstructText, LevelText } from "@/content/en-GB/constructs";
import { LEVELS, readAll, type Level } from "@/lib/instruments/interpret";
import type { Citations, InstrumentSummary } from "@/lib/instruments/registry";
import { inHundred, type ScaleResult } from "@/lib/results/reading";
import { FindingList } from "./findings";

/** What a score can look like in daily life, at the level or levels it could belong to. */
export function Interpretation({
  scale,
  text,
  instrument,
  citations,
}: {
  scale: ScaleResult;
  text: ConstructText;
  instrument: InstrumentSummary;
  citations: Citations;
}) {
  const t = useTranslations("Results.meaning");
  // Without a comparison group nobody can be placed, so the whole range is shown.
  const shown: readonly Level[] = scale.reading?.possibleLevels ?? LEVELS;
  const others = LEVELS.filter((level) => !shown.includes(level));

  return (
    <div className="mt-6 border-t border-line pt-5">
      <h4 className="text-lg font-bold">{t("title")}</h4>
      {scale.reading ? null : <p className="mt-1 text-muted">{t("wholeRange")}</p>}
      <div className="mt-3 space-y-5">
        {shown.map((level) => (
          <LevelBlock
            key={level}
            text={text.levels[level]}
            heading={shown.length > 1 ? t(`if.${level}`) : null}
          />
        ))}
      </div>

      <div className="mt-4">
        {text.findings.length > 0 ? (
          <Disclosure summary={t("research")}>
            <FindingList findings={text.findings} citations={citations} />
          </Disclosure>
        ) : null}
        {others.length > 0 ? (
          <Disclosure summary={t("others")}>
            <div className="space-y-5">
              {others.map((level) => (
                <LevelBlock key={level} text={text.levels[level]} heading={t(`if.${level}`)} />
              ))}
            </div>
          </Disclosure>
        ) : null}
        <OtherGroups scale={scale} instrument={instrument} />
        <Disclosure summary={t("questions")}>
          <ul className="list-disc space-y-2 pl-5">
            {text.questions.map((question) => (
              <li key={question}>{question}</li>
            ))}
          </ul>
        </Disclosure>
      </div>
    </div>
  );
}

function LevelBlock({ text, heading }: { text: LevelText; heading: string | null }) {
  const t = useTranslations("Results.meaning");
  return (
    <div>
      {heading ? <h5 className="font-bold">{heading}</h5> : null}
      <dl className="mt-1 space-y-2">
        {(["daily", "upside", "risk"] as const).map((part) => (
          <div key={part} className="sm:grid sm:grid-cols-[9rem_1fr] sm:gap-4">
            <dt className="font-semibold text-muted">{t(part)}</dt>
            <dd>{text[part]}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** The same score against other published groups, to show how much the choice of group matters. */
function OtherGroups({ scale, instrument }: { scale: ScaleResult; instrument: InstrumentSummary }) {
  const t = useTranslations("Results.meaning");
  const format = useFormatter();
  if (scale.raw === null) return null;
  const readings = readAll(instrument, scale.subscaleId, scale.raw).filter(
    (reading) => !reading.norm.primary,
  );
  if (readings.length === 0) return null;
  return (
    <Disclosure summary={t("groups")}>
      <ul className="space-y-3">
        {readings.map((reading) => (
          <li key={reading.norm.id}>
            {t("group", {
              group: reading.norm.sample.label,
              n: format.number(reading.norm.n),
              value: inHundred(reading.percentile),
              low: inHundred(reading.percentileLow),
              high: inHundred(reading.percentileHigh),
            })}
          </li>
        ))}
      </ul>
    </Disclosure>
  );
}
