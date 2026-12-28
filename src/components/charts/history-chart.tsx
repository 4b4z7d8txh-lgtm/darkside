"use client";

import {
  CartesianGrid,
  ErrorBar,
  Line,
  LineChart,
  ReferenceArea,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { HistorySeries } from "@/lib/results/history";
import { AXIS_TICK, ChartFrame, GRID, TooltipBox } from "./chart-parts";

export const HISTORY_CHART_HEIGHT = 230;

interface ChartPoint {
  time: number;
  raw: number;
  error: [number, number];
  dateText: string;
  tickText: string;
  scoreText: string;
  rangeText: string | null;
}

function PointTooltip({ active, payload }: { active?: boolean; payload?: unknown }) {
  const point = Array.isArray(payload)
    ? (payload as { payload?: ChartPoint }[])[0]?.payload
    : undefined;
  if (!active || !point) return null;
  return (
    <TooltipBox title={point.dateText}>
      <p>{point.scoreText}</p>
      {point.rangeText ? <p className="text-muted">{point.rangeText}</p> : null}
    </TooltipBox>
  );
}

/** One scale over time, with its likely range and the comparison group's typical range. */
export function HistoryChart({
  series,
  formatDate,
  scoreText,
  rangeText,
}: {
  series: HistorySeries;
  formatDate: (iso: string, style?: "long" | "medium") => string;
  scoreText: (score: number) => string;
  rangeText: (low: number, high: number) => string;
}) {
  const points: ChartPoint[] = series.points.map((point) => ({
    time: Date.parse(point.completedAt),
    raw: point.raw,
    error:
      point.low === null || point.high === null
        ? [0, 0]
        : [point.raw - point.low, point.high - point.raw],
    dateText: formatDate(point.completedAt),
    tickText: formatDate(point.completedAt, "medium"),
    scoreText: scoreText(point.raw),
    rangeText: point.low === null || point.high === null ? null : rangeText(point.low, point.high),
  }));
  const first = points[0]!;
  const last = points.at(-1)!;
  const sameDay = first.dateText === last.dateText;
  // Air on both sides, so the date labels fit and the typical range fills the plot.
  const margin = Math.max(last.time - first.time, 60_000) * 0.18;
  const ticks = Array.from({ length: series.max - series.min + 1 }, (_, i) => series.min + i);

  return (
    <ChartFrame height={HISTORY_CHART_HEIGHT}>
      {(width) => (
        <LineChart
          accessibilityLayer={false}
          data={points}
          width={width}
          height={HISTORY_CHART_HEIGHT}
          margin={{ top: 12, right: 12, bottom: 0, left: 0 }}
        >
          <CartesianGrid vertical={false} {...GRID} />
          {series.typical ? (
            <ReferenceArea
              y1={Math.max(series.min, series.typical.low)}
              y2={Math.min(series.max, series.typical.high)}
              fill="var(--chart-group)"
              fillOpacity={0.22}
              stroke="none"
            />
          ) : null}
          <XAxis
            dataKey="time"
            type="number"
            domain={[first.time - margin, last.time + margin]}
            ticks={sameDay ? [first.time] : [first.time, last.time]}
            tickFormatter={(time: number) =>
              points.find((point) => point.time === time)?.tickText ?? ""
            }
            interval={0}
            tick={AXIS_TICK}
            tickLine={false}
            axisLine={{ stroke: "var(--control)" }}
          />
          <YAxis
            domain={[series.min, series.max]}
            ticks={ticks}
            width={28}
            tick={AXIS_TICK}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            content={<PointTooltip />}
            cursor={{ stroke: "var(--control)", strokeWidth: 1 }}
            isAnimationActive={false}
          />
          <Line
            type="linear"
            dataKey="raw"
            stroke="var(--chart-you)"
            strokeWidth={2}
            dot={{ r: 5, fill: "var(--chart-you)", stroke: "var(--surface)", strokeWidth: 2 }}
            activeDot={{ r: 7, fill: "var(--chart-you)", stroke: "var(--surface)", strokeWidth: 2 }}
            isAnimationActive={false}
          >
            {series.typical ? (
              <ErrorBar
                dataKey="error"
                width={6}
                stroke="var(--chart-you)"
                strokeWidth={2}
                isAnimationActive={false}
              />
            ) : null}
          </Line>
        </LineChart>
      )}
    </ChartFrame>
  );
}
