"use client";

import { useFormatter, useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Segmented } from "@/components/ui/segmented";
import { getConstruct } from "@/content";
import type { Overview } from "@/lib/results/overview";
import type { LabelledRow } from "@/components/charts/overview-charts";

// The chart library is large, so it only loads on pages that draw a chart.
const Bars = dynamic(
  () => import("@/components/charts/overview-charts").then((charts) => charts.OverviewBars),
  { ssr: false },
);
const Radar = dynamic(
  () => import("@/components/charts/overview-charts").then((charts) => charts.OverviewRadar),
  { ssr: false },
);

type View = "bars" | "radar" | "table";

/** All scales of one questionnaire on a single axis, as bars, a radar or a table. */
export function OverviewPanel({ overview }: { overview: Overview }) {
  const t = useTranslations("Results.overview");
  const format = useFormatter();
  const [view, setView] = useState<View>("bars");
  const percentile = overview.unit === "percentile";
  const number = (value: number) =>
    percentile
      ? String(value)
      : format.number(value, { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  const rows: LabelledRow[] = overview.rows.map((row) => ({
    id: row.subscaleId,
    label: getConstruct(row.construct).title,
    value: row.value,
    low: row.low,
    high: row.high,
    valueText: percentile
      ? t("tipPercentile", { value: row.value })
      : t("tipRaw", { value: number(row.value) }),
    rangeText:
      row.low === null || row.high === null ? null : t("tipRange", { low: row.low, high: row.high }),
  }));
  const hasRange = rows.some((row) => row.low !== null);
  const chart = { overview, rows, middleLabel: t("middle") };

  return (
    <Card>
      <Segmented
        label={t("showAs")}
        value={view}
        onChange={setView}
        options={[
          { value: "bars", label: t("bars") },
          // A radar needs at least three spokes to have a shape.
          ...(rows.length > 2 ? [{ value: "radar" as const, label: t("radar") }] : []),
          { value: "table", label: t("table") },
        ]}
      />

      {view === "table" ? null : (
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-muted">
          <Key label={t("keyScore")}>
            {view === "bars" ? (
              <span className="h-3 w-7 rounded-r-sm bg-chart-you" />
            ) : (
              <span className="size-3.5 rounded-full bg-chart-you" />
            )}
          </Key>
          {hasRange ? (
            <Key label={t("keyRange")}>
              {view === "bars" ? (
                <span className="flex h-3 w-7 items-center border-x-2 border-ink">
                  <span className="h-0.5 w-full bg-ink" />
                </span>
              ) : (
                <span className="h-3.5 w-7 rounded-sm bg-chart-you/25" />
              )}
            </Key>
          ) : null}
          {/* The bars carry this label on the line itself. */}
          {percentile && view === "radar" ? (
            <Key label={t("middle")}>
              <span className="w-7 border-t-2 border-dashed border-muted" />
            </Key>
          ) : null}
        </ul>
      )}

      {view === "table" ? null : (
        <div className="@container mt-3">
          {/* Holds the space while the chart loads, so nothing jumps. */}
          <div style={{ minHeight: view === "bars" ? rows.length * 64 + 44 : 230 }}>
            {view === "bars" ? <Bars {...chart} /> : <Radar {...chart} />}
          </div>
          {view === "radar" ? (
            // Names don't fit around a small radar, so its spokes are numbered.
            <ol aria-hidden="true" className="hidden list-decimal space-y-1 pl-6 @max-[26.25rem]:block">
              {rows.map((row) => (
                <li key={row.id}>{row.label}</li>
              ))}
            </ol>
          ) : null}
        </div>
      )}

      <div className={view === "table" ? "overflow-x-auto" : "sr-only"}>
        <table className="w-full text-left">
          <caption className="sr-only">
            {percentile
              ? t("introPercentile")
              : t("introRaw", { min: overview.min, max: overview.max })}
          </caption>
          <thead>
            <tr className="border-b border-control">
              <th scope="col" className="py-2 pr-4 font-semibold">
                {t("colScale")}
              </th>
              <th scope="col" className="py-2 pr-4 font-semibold">
                {percentile ? t("colPercentile") : t("colRaw")}
              </th>
              {hasRange ? (
                <th scope="col" className="py-2 font-semibold">
                  {t("colRange")}
                </th>
              ) : null}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-line last:border-b-0">
                <th scope="row" className="py-2.5 pr-4 font-medium">
                  {row.label}
                </th>
                <td className="py-2.5 pr-4 tabular-nums">{number(row.value)}</td>
                {hasRange ? (
                  <td className="py-2.5 tabular-nums">
                    {row.low === null || row.high === null
                      ? "–"
                      : t("range", { low: row.low, high: row.high })}
                  </td>
                ) : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function Key({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-2">
      <span aria-hidden="true" className="flex forced-color-adjust-none">
        {children}
      </span>
      {label}
    </li>
  );
}
