"use client";

import type { Route } from "next";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import Link from "next/link";
import { DataLink } from "@/components/privacy/data-link";
import { LinkButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Disclosure } from "@/components/ui/disclosure";
import { Notice } from "@/components/ui/notice";
import { LoadingBlock } from "@/components/ui/page";
import { getConstruct } from "@/content";
import { useDayNames, useLocalDate } from "@/i18n/use-local-date";
import { useScoreNumber } from "@/i18n/use-score-number";
import type { ChangeReading } from "@/lib/instruments/change";
import type { Citations, InstrumentSummary } from "@/lib/instruments/registry";
import { groupResults, type HistoryGroup, type HistorySeries } from "@/lib/results/history";
import { useMirror } from "@/lib/store/use-mirror";
import { BandKey } from "./band-key";
import { Cite } from "./findings";
import { LimitsNotice, LimitsSummary } from "./limits";

const Chart = dynamic(
  () => import("@/components/charts/history-chart").then((charts) => charts.HistoryChart),
  { ssr: false },
);

export function HistoryView({
  instruments,
  citations,
}: {
  instruments: InstrumentSummary[];
  citations: Citations;
}) {
  const t = useTranslations("Results");
  const common = useTranslations("Common");
  const mirror = useMirror();
  if (!mirror.ready) return <LoadingBlock label={common("loading")} />;

  const groups = groupResults(mirror.snapshot.state.results, instruments);
  if (groups.length === 0) {
    return (
      <Card>
        <h2 className="text-xl font-bold">{t("emptyTitle")}</h2>
        <p className="mt-2 mb-5 text-muted">{t("emptyBody")}</p>
        <LinkButton href="/assess">{t("toAssess")}</LinkButton>
      </Card>
    );
  }
  const hasTrend = groups.some((group) => group.series.length > 0);
  return (
    <>
      <LimitsSummary />
      {hasTrend ? (
        <Notice tone="plain" title={t("history.noteTitle")} className="mt-6">
          <p>
            {t("history.noteBody")} (<Cite source="jacobson-truax-1991" citations={citations} />)
          </p>
        </Notice>
      ) : null}
      <div className="mt-10 space-y-12">
        {groups.map((group) => (
          <GroupSection key={group.instrumentId} group={group} />
        ))}
      </div>
      <div className="mt-12">
        <LimitsNotice />
      </div>
      <DataLink />
    </>
  );
}

function GroupSection({ group }: { group: HistoryGroup }) {
  const t = useTranslations("Results");
  const dayName = useDayNames(group.results.map((result) => result.completedAt));
  const heading = `history-${group.instrumentId}`;
  const name = group.instrument?.name ?? group.instrumentId;
  return (
    <section aria-labelledby={heading}>
      <h2 id={heading} className="text-2xl font-bold">
        {name}
      </h2>
      <ul className="mt-3 divide-y divide-line border-y border-line">
        {group.results.map((result) => (
          <li key={result.id}>
            <Link
              href={`/results/${result.id}` as Route}
              className="link flex min-h-12 items-center font-medium"
            >
              {t("history.open", { date: dayName(result.completedAt) })}
            </Link>
          </li>
        ))}
      </ul>
      {group.series.length > 0 ? (
        <>
          <h3 className="mt-8 mb-3 text-xl font-bold">{t("history.trendTitle")}</h3>
          <BandKey showTypical={group.series.some((series) => series.typical)} />
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {group.series.map((series) => (
              <TrendCard key={series.subscaleId} series={series} dayName={dayName} />
            ))}
          </div>
          <Disclosure summary={t("history.table")} className="mt-3">
            <TrendTable
              label={t("history.tableLabel", { name })}
              series={group.series}
              dayName={dayName}
            />
          </Disclosure>
        </>
      ) : null}
    </section>
  );
}

type DayName = (iso: string) => string;

function TrendCard({ series, dayName }: { series: HistorySeries; dayName: DayName }) {
  const t = useTranslations("Results.history");
  const localDate = useLocalDate();
  const number = useScoreNumber();
  return (
    <Card>
      <h4 className="text-lg font-bold">{getConstruct(series.construct).title}</h4>
      <div className="mt-1 mb-4 space-y-1">
        <ChangeText change={series.sinceLast} since="last" digits={series.digits} />
        {series.sinceFirst ? (
          <ChangeText change={series.sinceFirst} since="first" digits={series.digits} />
        ) : null}
      </div>
      <Chart
        series={series}
        dayName={dayName}
        shortDate={(iso) => localDate(iso, "medium")}
        scoreText={(score) => t("tipScore", { score: number(score, series.digits) })}
        rangeText={(low, high) =>
          t("tipRange", { low: number(low, series.digits), high: number(high, series.digits) })
        }
      />
    </Card>
  );
}

function ChangeText({
  change,
  since,
  digits,
}: {
  change: ChangeReading | null;
  since: "last" | "first";
  digits: number;
}) {
  const t = useTranslations("Results.history");
  const number = useScoreNumber();
  if (!change) return <p>{t("changeUnknown")}</p>;
  // Differences that would print as "0.0" are no difference to a reader.
  if (Math.abs(change.difference) < 0.05) return <p>{t("changeNone", { since })}</p>;
  const values = {
    since,
    direction: change.direction,
    amount: number(Math.abs(change.difference), digits),
  };
  return (
    <p className={change.beyondError ? "font-semibold" : undefined}>
      {change.beyondError ? t("changeBeyond", values) : t("changeWithin", values)}
    </p>
  );
}

function TrendTable({
  label,
  series,
  dayName,
}: {
  label: string;
  series: HistorySeries[];
  dayName: DayName;
}) {
  const t = useTranslations("Results.history");
  const number = useScoreNumber();
  const dates = [
    ...new Map(
      series.flatMap((entry) => entry.points.map((p) => [p.resultId, p.completedAt] as const)),
    ),
  ].sort((a, b) => a[1].localeCompare(b[1]));
  return (
    // Focusable, so the keyboard can scroll it sideways on small screens.
    <div
      className="overflow-x-auto"
      role="region"
      aria-label={label}
      tabIndex={0}
    >
      <table className="w-full min-w-max text-left">
        <thead>
          <tr className="border-b border-control">
            <th scope="col" className="py-2 pr-6 font-semibold">
              {t("colDate")}
            </th>
            {series.map((entry) => (
              <th key={entry.subscaleId} scope="col" className="py-2 pr-6 font-semibold">
                {getConstruct(entry.construct).title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {dates.map(([resultId, completedAt]) => (
            <tr key={resultId} className="border-b border-line last:border-b-0">
              <th scope="row" className="py-2.5 pr-6 font-medium">
                {dayName(completedAt)}
              </th>
              {series.map((entry) => {
                const point = entry.points.find((p) => p.resultId === resultId);
                return (
                  <td key={entry.subscaleId} className="py-2.5 pr-6 tabular-nums">
                    {!point
                      ? "–"
                      : point.low === null || point.high === null
                        ? number(point.raw, entry.digits)
                        : t("cell", {
                            score: number(point.raw, entry.digits),
                            low: number(point.low, entry.digits),
                            high: number(point.high, entry.digits),
                          })}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
