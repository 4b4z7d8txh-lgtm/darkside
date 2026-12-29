"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ErrorBar,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ReferenceLine,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Overview } from "@/lib/results/overview";
import { AXIS_TICK, ChartFrame, GRID, LABEL_TICK, NARROW, TooltipBox } from "./chart-parts";

export interface LabelledRow {
  id: string;
  label: string;
  value: number;
  low: number | null;
  high: number | null;
  /** Ready-made sentences for the tooltip. */
  valueText: string;
  rangeText: string | null;
}

export interface OverviewChartProps {
  overview: Overview;
  rows: LabelledRow[];
  middleLabel: string;
}


function RowTooltip({ active, payload }: { active?: boolean; payload?: unknown }) {
  const entries = Array.isArray(payload) ? (payload as { payload?: LabelledRow }[]) : [];
  const row = entries.find((entry) => entry.payload?.valueText)?.payload;
  if (!active || !row) return null;
  return (
    <TooltipBox title={row.label}>
      <p>{row.valueText}</p>
      {row.rangeText ? <p className="text-muted">{row.rangeText}</p> : null}
    </TooltipBox>
  );
}

/** Asymmetric whiskers: how far the likely range reaches below and above the score. */
const whiskers = (row: LabelledRow): [number, number] =>
  row.low === null || row.high === null ? [0, 0] : [row.value - row.low, row.high - row.value];

export function OverviewBars({ overview, rows, middleLabel }: OverviewChartProps) {
  const hasRange = rows.some((row) => row.low !== null);
  return (
    <ChartFrame height={rows.length * 64 + 44}>
      {(width, height) => {
        const narrow = width < NARROW;
        return (
          <BarChart
            accessibilityLayer={false}
            data={rows}
            layout="vertical"
            width={width}
            height={height}
            margin={{ top: 22, right: 16, bottom: 0, left: 0 }}
          >
            <CartesianGrid horizontal={false} {...GRID} />
            <XAxis
              type="number"
              domain={[overview.min, overview.max]}
              ticks={overview.ticks}
              interval={0}
              tick={AXIS_TICK}
              tickLine={false}
              axisLine={{ stroke: "var(--control)" }}
            />
            <YAxis
              type="category"
              dataKey="label"
              width={narrow ? 104 : 136}
              tick={narrow ? { ...LABEL_TICK, fontSize: 14 } : LABEL_TICK}
              tickLine={false}
              axisLine={{ stroke: "var(--control)" }}
            />
            {overview.unit === "percentile" ? (
              <ReferenceLine
                x={50}
                stroke="var(--muted)"
                strokeWidth={1.5}
                strokeDasharray="5 4"
                label={{ value: middleLabel, position: "top", fill: "var(--muted)", fontSize: 14 }}
              />
            ) : null}
            <Tooltip
              content={<RowTooltip />}
              cursor={{ fill: "var(--sunken)", stroke: "none" }}
              // On a phone the plot is narrower than the tooltip, so pin it to the left edge.
              position={narrow ? { x: 0 } : undefined}
              isAnimationActive={false}
            />
            <Bar
              dataKey="value"
              barSize={18}
              radius={[0, 4, 4, 0]}
              fill="var(--chart-you)"
              isAnimationActive={false}
            >
              {hasRange ? (
                <ErrorBar
                  dataKey={whiskers}
                  width={8}
                  stroke="var(--ink)"
                  strokeWidth={2}
                  isAnimationActive={false}
                />
              ) : null}
            </Bar>
          </BarChart>
        );
      }}
    </ChartFrame>
  );
}

const MAX_LINE = 13;

function wrapWords(text: string): string[] {
  const lines: string[] = [];
  for (const word of text.split(" ")) {
    const last = lines.at(-1);
    if (last !== undefined && `${last} ${word}`.length <= MAX_LINE) {
      lines[lines.length - 1] = `${last} ${word}`;
    } else {
      lines.push(word);
    }
  }
  return lines;
}

interface AngleTickProps {
  /** Shows the number of the spoke in place of its name, for small screens. */
  numbered: boolean;
  index?: number;
  x?: number | string;
  y?: number | string;
  textAnchor?: "start" | "middle" | "end" | "inherit";
  payload?: { value?: string };
}

function AngleTick({ numbered, index = 0, x = 0, y = 0, textAnchor, payload }: AngleTickProps) {
  const lines = numbered ? [String(index + 1)] : wrapWords(payload?.value ?? "");
  const extra = lines.length - 1;
  // Beside the chart a label is centred on its spoke. Above it, extra lines go upwards.
  const start = textAnchor !== "middle" ? 0.35 - extra * 0.6 : index === 0 ? -extra * 1.2 : 0.8;
  return (
    <text
      x={x}
      y={y}
      textAnchor={textAnchor}
      fill="var(--ink)"
      fontSize={numbered ? 16 : 15}
      fontWeight={numbered ? 700 : 400}
    >
      {lines.map((line, i) => (
        <tspan key={line} x={x} dy={i === 0 ? `${start}em` : "1.2em"}>
          {line}
        </tspan>
      ))}
    </text>
  );
}

/** With an odd number of spokes none points straight down, so the chart needs less room below. */
function radarSize(width: number, spokes: number) {
  const square = Math.min(400, width * 0.95);
  const radius = square * 0.36;
  const lowest = Math.max(
    ...Array.from({ length: spokes }, (_, i) => -Math.cos((2 * Math.PI * i) / spokes)),
  );
  return { middle: square / 2, radius, height: Math.round(square - (1 - lowest) * radius) };
}

export function OverviewRadar({ overview, rows }: OverviewChartProps) {
  const hasRange = rows.every((row) => row.low !== null);
  return (
    <ChartFrame height={(width) => radarSize(width, rows.length).height}>
      {(width, height) => (
        <RadarChart
          accessibilityLayer={false}
          data={rows}
          width={width}
          height={height}
          cy={radarSize(width, rows.length).middle}
          outerRadius={radarSize(width, rows.length).radius}
        >
          <PolarGrid {...GRID} />
          <PolarAngleAxis
            dataKey="label"
            tick={<AngleTick numbered={width < NARROW} />}
            tickSize={18}
            tickLine={false}
          />
          <PolarRadiusAxis
            type="number"
            domain={[overview.min, overview.max]}
            ticks={overview.ticks}
            angle={90}
            // Beside the spoke, so the dot of the first score doesn't cover a number.
            tick={{ ...AXIS_TICK, fontSize: 13, dx: 9 }}
            axisLine={false}
          />
          {hasRange ? (
            <Radar
              dataKey={(row: LabelledRow) => [row.low, row.high]}
              stroke="none"
              fill="var(--chart-you)"
              fillOpacity={0.22}
              isAnimationActive={false}
              tooltipType="none"
            />
          ) : null}
          {overview.unit === "percentile" ? (
            <Radar
              dataKey={() => 50}
              stroke="var(--muted)"
              strokeWidth={1.5}
              strokeDasharray="5 4"
              fill="none"
              isAnimationActive={false}
              tooltipType="none"
            />
          ) : null}
          <Radar
            dataKey="value"
            stroke="var(--chart-you)"
            strokeWidth={2}
            fill="none"
            dot={{ r: 5, fill: "var(--chart-you)", stroke: "var(--surface)", strokeWidth: 2 }}
            isAnimationActive={false}
          />
          <Tooltip content={<RowTooltip />} isAnimationActive={false} />
        </RadarChart>
      )}
    </ChartFrame>
  );
}
