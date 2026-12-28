import type { HabitAnswer } from "@/lib/store/schema";

/** Empty, half or full circle, or a dash. The words are always next to it or read aloud. */
export function HabitMark({ answer }: { answer: HabitAnswer }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6 shrink-0">
      {answer === null ? (
        <path d="M8 12h8" stroke="var(--control)" strokeWidth="2" strokeLinecap="round" />
      ) : (
        <circle
          cx="12"
          cy="12"
          r="8"
          fill={answer === 2 ? "var(--chart-you)" : "none"}
          stroke={answer === 0 ? "var(--control)" : "var(--chart-you)"}
          strokeWidth="2"
        />
      )}
      {answer === 1 ? <path d="M4 12a8 8 0 0 0 16 0Z" fill="var(--chart-you)" /> : null}
    </svg>
  );
}
