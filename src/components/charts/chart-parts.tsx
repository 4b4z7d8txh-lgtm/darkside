"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Shared look for the Recharts charts. Colours come from the design tokens. */
export const AXIS_TICK = { fill: "var(--muted)", fontSize: 14 } as const;
export const LABEL_TICK = { fill: "var(--ink)", fontSize: 15 } as const;
export const GRID = { stroke: "var(--chart-grid)", strokeWidth: 1 } as const;

/** Below this width a chart switches to its compact layout. */
export const NARROW = 420;

export function TooltipBox({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <div className="max-w-56 rounded-control border border-line bg-surface px-3 py-2 text-ink shadow-lg">
      <p className="font-bold">{title}</p>
      {children}
    </div>
  );
}

/**
 * Measures its own width and draws the chart to fit. Charts are for people who can see them:
 * the same numbers are always in a table or in the text beside the chart, so the drawing is
 * hidden from screen readers.
 */
export function ChartFrame({
  height,
  children,
}: {
  /** A fixed height, or one that follows the width. */
  height: number | ((width: number) => number);
  children: (width: number, height: number) => ReactNode;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setWidth(Math.floor(entry.contentRect.width));
    });
    if (frame.current) observer.observe(frame.current);
    return () => observer.disconnect();
  }, []);
  const tall = typeof height === "number" ? height : width > 0 ? height(width) : undefined;
  return (
    <div ref={frame} aria-hidden="true" className="w-full min-w-0" style={{ height: tall }}>
      {width > 0 && tall ? children(width, tall) : null}
    </div>
  );
}
