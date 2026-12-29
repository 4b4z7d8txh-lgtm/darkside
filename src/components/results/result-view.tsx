"use client";

import type { Route } from "next";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { RoundLink } from "@/components/round/round-link";
import { SupportPrompt } from "@/components/support/support-prompt";
import { LinkButton } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Notice } from "@/components/ui/notice";
import { LoadingBlock, PageHeader } from "@/components/ui/page";
import { getInstrumentFindings } from "@/content";
import { useLocalDate } from "@/i18n/use-local-date";
import type { Citations, InstrumentSummary } from "@/lib/instruments/registry";
import { feedsImpact } from "@/lib/impact/patterns";
import { buildOverview } from "@/lib/results/overview";
import { readResult } from "@/lib/results/reading";
import { OBSERVED } from "@/lib/round/rules";
import { useMirror } from "@/lib/store/use-mirror";
import { BandKey } from "./band-key";
import { FindingList } from "./findings";
import { LimitsNotice, LimitsSummary } from "./limits";
import { OverviewPanel } from "./overview";
import { QualityNotes } from "./quality-notes";
import { ScaleCard } from "./scale-card";

export function ResultView({
  resultId,
  instruments,
  citations,
  rounds,
}: {
  resultId: string;
  instruments: InstrumentSummary[];
  citations: Citations;
  /** Whether people can start a 360° round on this site. */
  rounds: boolean;
}) {
  const t = useTranslations("Results");
  const common = useTranslations("Common");
  const localDate = useLocalDate();
  const router = useRouter();
  const mirror = useMirror();
  if (!mirror.ready) return <LoadingBlock label={common("loading")} />;

  const result = mirror.snapshot.state.results.find((entry) => entry.id === resultId);
  const instrument = instruments.find((entry) => entry.id === result?.instrumentId);
  if (!result || !instrument) {
    return (
      <>
        <PageHeader title={t("missingTitle")} intro={t("missingBody")} />
        <div className="flex flex-wrap gap-3">
          <LinkButton href="/results">{t("toResults")}</LinkButton>
          <LinkButton href="/assess" variant="secondary">
            {t("toAssess")}
          </LinkButton>
        </div>
      </>
    );
  }

  const scales = readResult(result, instrument);
  const overview = buildOverview(scales);
  const findings = getInstrumentFindings(instrument.id);

  const remove = () => {
    mirror.store.update((state) => ({
      ...state,
      results: state.results.filter((entry) => entry.id !== result.id),
    }));
    router.replace("/results");
  };

  return (
    <>
      <PageHeader
        title={instrument.name}
        intro={t("completedOn", { date: localDate(result.completedAt) })}
      />
      <div className="space-y-6">
        <SupportPrompt topics={result.supportTopics} />
        <LimitsSummary />
        {result.instrumentVersion === instrument.version ? null : (
          <Notice tone="plain" title={t("olderVersion.title")}>
            <p>{t("olderVersion.body")}</p>
          </Notice>
        )}
        <QualityNotes
          quality={result.quality}
          minSecondsPerItem={instrument.quality.minSecondsPerItem}
        />
      </div>

      {overview ? (
        <section aria-labelledby="overview" className="mt-10">
          <h2 id="overview" className="text-2xl font-bold">
            {t("overview.title")}
          </h2>
          <p className="prose-measure mt-1 mb-4 text-muted">
            {overview.unit === "percentile"
              ? t("overview.introPercentile")
              : t("overview.introRaw", { min: overview.min, max: overview.max })}
          </p>
          <OverviewPanel overview={overview} />
        </section>
      ) : null}

      <section aria-labelledby="scores" className="mt-10">
        <h2 id="scores" className="mb-4 text-2xl font-bold">
          {t("scoresTitle", { count: scales.length })}
        </h2>
        <BandKey showTypical={scales.some((scale) => scale.reading)} />
        <div className="space-y-5">
          {scales.map((scale) => (
            <ScaleCard
              key={scale.subscaleId}
              scale={scale}
              instrument={instrument}
              citations={citations}
            />
          ))}
        </div>
      </section>

      {findings.length > 0 ? (
        <section aria-labelledby="research" className="mt-10">
          <h2 id="research" className="mb-3 text-2xl font-bold">
            {t("researchTitle")}
          </h2>
          <FindingList findings={findings} citations={citations} />
        </section>
      ) : null}

      <div className="mt-10">
        <LimitsNotice />
      </div>

      {instrument.id === OBSERVED[instrument.mode] && (rounds || instrument.mode === "demo") ? (
        <div className="mt-10">
          <RoundLink />
        </div>
      ) : null}

      <section aria-labelledby="next" className="mt-10">
        <h2 id="next" className="mb-4 text-2xl font-bold">
          {t("nextTitle")}
        </h2>
        <div className="flex flex-wrap gap-3">
          {feedsImpact(instrument) ? (
            <LinkButton href="/impact">{t("toImpact")}</LinkButton>
          ) : null}
          <LinkButton variant="secondary" href="/results">
            {t("toResults")}
          </LinkButton>
          <LinkButton variant="secondary" href={`/assess/${instrument.id}` as Route}>
            {t("retake")}
          </LinkButton>
          <div className="-ml-3 basis-full">
            <ConfirmDialog
              trigger={t("delete.action")}
              triggerVariant="quiet"
              title={t("delete.title")}
              body={t("delete.body")}
              confirm={t("delete.confirm")}
              cancel={t("delete.cancel")}
              onConfirm={remove}
            />
          </div>
        </div>
      </section>
    </>
  );
}
