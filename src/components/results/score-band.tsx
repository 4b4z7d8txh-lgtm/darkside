import { cn } from "@/lib/cn";
import type { ScaleResult } from "@/lib/results/reading";

/**
 * One score on its full scale: the comparison group's typical range in grey, the likely range
 * in colour, and the score as a dot. Decorative for screen readers, because the text beside
 * it says the same.
 */
export function ScoreBand({
  scale,
  compact,
  reveal,
}: {
  scale: ScaleResult;
  compact?: boolean;
  /** Let the likely range open up around the score once, when the page appears. */
  reveal?: boolean;
}) {
  if (scale.raw === null) return null;
  const { min, max, raw, reading } = scale;
  const at = (value: number) => ((Math.min(max, Math.max(min, value)) - min) / (max - min)) * 100;
  const span = (low: number, high: number) => ({
    left: `${at(low)}%`,
    width: `${at(high) - at(low)}%`,
  });

  return (
    <div aria-hidden="true" className="px-2.5 pt-2 pb-1">
      <div className="relative h-10">
        <div className="absolute inset-x-0 top-1/2 h-px bg-control" />
        <div className="absolute top-1/2 left-0 h-3 w-px -translate-y-1/2 bg-control" />
        <div className="absolute top-1/2 right-0 h-3 w-px -translate-y-1/2 bg-control" />
        {reading ? (
          <>
            <div
              className="absolute top-1 bottom-1 rounded-sm bg-chart-group/30"
              style={span(reading.mean - reading.sd, reading.mean + reading.sd)}
            />
            <div
              className={cn(
                "absolute top-1/2 h-2 -translate-y-1/2 rounded-full bg-chart-you/45",
                reveal && "motion-safe:animate-spread",
              )}
              style={{
                ...span(reading.low, reading.high),
                transformOrigin: `${((raw - reading.low) / (reading.high - reading.low)) * 100}% 50%`,
              }}
            />
          </>
        ) : null}
        <div
          className="absolute top-1/2 size-4.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-chart-you"
          style={{ left: `${at(raw)}%` }}
        />
      </div>
      {compact ? null : (
        <div className="flex justify-between text-sm text-muted">
          <span>{min}</span>
          <span>{max}</span>
        </div>
      )}
    </div>
  );
}
