import type { Comparison } from "@/lib/round/compare";

/**
 * The own score with its likely range above, the others' average below, on one scale.
 * Decorative for screen readers, because the text beside it says the same.
 */
export function GapBand({ row }: { row: Comparison }) {
  const { min, max, own, others } = row;
  if (!own && others === null) return null;
  const at = (value: number) => ((Math.min(max, Math.max(min, value)) - min) / (max - min)) * 100;
  const marks = Array.from({ length: Math.round(max - min) + 1 }, (_, i) => min + i);
  return (
    <div aria-hidden="true" className="px-2.5 pt-2">
      <div className="relative h-14 border-b border-control">
        {marks.map((mark) => (
          <div
            key={mark}
            className="absolute inset-y-0 w-px bg-chart-grid"
            style={{ left: `${at(mark)}%` }}
          />
        ))}
        {own?.reading ? (
          <div
            className="absolute top-3 h-2 rounded-full bg-chart-you/45"
            style={{
              left: `${at(own.reading.low)}%`,
              width: `${at(own.reading.high) - at(own.reading.low)}%`,
            }}
          />
        ) : null}
        {own?.raw != null ? (
          <div
            className="absolute top-4 size-4.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-chart-you"
            style={{ left: `${at(own.raw)}%` }}
          />
        ) : null}
        {others !== null ? (
          <div
            className="absolute top-10 size-4 -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-[3px] border-2 border-surface bg-chart-others"
            style={{ left: `${at(others)}%` }}
          />
        ) : null}
      </div>
      <div className="relative h-7 text-sm text-muted">
        {marks.map((mark) => (
          <span
            key={mark}
            className="absolute top-1 -translate-x-1/2"
            style={{ left: `${at(mark)}%` }}
          >
            {mark}
          </span>
        ))}
      </div>
    </div>
  );
}

export function OthersMark() {
  return (
    <span
      aria-hidden="true"
      className="mx-0.5 size-3 rotate-45 rounded-[2px] bg-chart-others forced-color-adjust-none"
    />
  );
}
