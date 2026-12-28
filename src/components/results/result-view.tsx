"use client";

import type { Route } from "next";
import { useTranslations } from "next-intl";
import { LinkButton } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { LoadingBlock, PageHeader } from "@/components/ui/page";
import { useLocalDate } from "@/i18n/use-local-date";
import type { InstrumentSummary } from "@/lib/instruments/registry";
import { readResult } from "@/lib/results/reading";
import { useMirror } from "@/lib/store/use-mirror";
import { BandKey } from "./band-key";
import { QualityNotes } from "./quality-notes";
import { ScaleCard } from "./scale-card";
import { SupportPrompt } from "./support-prompt";

export function ResultView({
  resultId,
  instruments,
}: {
  resultId: string;
  instruments: InstrumentSummary[];
}) {
  const t = useTranslations("Results");
  const common = useTranslations("Common");
  const localDate = useLocalDate();
  const mirror = useMirror();
  if (!mirror.ready) return <LoadingBlock label={common("loading")} />;

  const result = mirror.snapshot.state.results.find((entry) => entry.id === resultId);
  const instrument = instruments.find((entry) => entry.id === result?.instrumentId);
  if (!result || !instrument) {
    return (
      <>
        <PageHeader title={t("missingTitle")} intro={t("missingBody")} />
        <LinkButton href="/assess">{t("toAssess")}</LinkButton>
      </>
    );
  }

  const scales = readResult(result, instrument);
  return (
    <>
      <PageHeader
        title={instrument.name}
        intro={t("completedOn", { date: localDate(result.completedAt) })}
      />
      <div className="space-y-5">
        <SupportPrompt topics={result.supportTopics} />
        <LimitsNotice />
        <QualityNotes
          quality={result.quality}
          minSecondsPerItem={instrument.quality.minSecondsPerItem}
        />
      </div>
      <section aria-labelledby="scores" className="mt-10">
        <h2 id="scores" className="mb-4 text-2xl font-bold">
          {t("scoresTitle")}
        </h2>
        <BandKey showTypical={scales.some((scale) => scale.reading)} />
        <div className="space-y-5">
          {scales.map((scale) => (
            <ScaleCard key={scale.subscaleId} scale={scale} />
          ))}
        </div>
      </section>
      <div className="mt-8">
        <LinkButton variant="secondary" href={`/assess/${instrument.id}` as Route}>
          {t("retake")}
        </LinkButton>
      </div>
    </>
  );
}

/** Shown on every page that shows a score. */
export function LimitsNotice() {
  const t = useTranslations("Results.limits");
  return (
    <Notice tone="note" title={t("title")}>
      <ul className="list-disc space-y-1.5 pl-5">
        <li>{t("selfReport")}</li>
        <li>{t("desirability")}</li>
        <li>{t("snapshot")}</li>
        <li>{t("notDiagnosis")}</li>
      </ul>
    </Notice>
  );
}
