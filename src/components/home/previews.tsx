import { SkillsWheel } from "@/components/growth/skills-wheel";
import { GapBand } from "@/components/round/gap-band";
import { getConstruct, getPattern } from "@/content";
import { cn } from "@/lib/cn";
import { MODULES } from "@/lib/growth/modules";
import type { InstrumentSummary } from "@/lib/instruments/registry";
import type { InstrumentFile } from "@/lib/instruments/schema";
import { readResult } from "@/lib/results/reading";

/**
 * Pieces of the real pages, drawn small. They repeat what the text next to them says, so
 * they're hidden from screen readers and nothing in them can be pressed.
 */

const CHOSEN = 4;

export function StatementPreview({ instrument }: { instrument: InstrumentFile }) {
  const { min, max, minLabel, maxLabel } = instrument.responseScale;
  const item = instrument.items.find((entry) => !entry.reverse);
  if (!item) return null;
  return (
    <div className="w-full max-w-md">
      <p className="mb-3 text-lg font-medium">{item.text}</p>
      <div className="flex gap-1.5">
        {Array.from({ length: max - min + 1 }, (_, i) => min + i).map((option) => (
          <div
            key={option}
            className={cn(
              "flex h-14 flex-1 flex-col items-center justify-center gap-1 rounded-control border bg-surface text-sm font-semibold",
              option === CHOSEN ? "border-brand bg-brand-soft" : "border-control",
            )}
          >
            <span
              className={cn(
                "size-4 rounded-full border-2",
                option === CHOSEN ? "border-brand bg-brand ring-2 ring-surface ring-inset" : "border-control",
              )}
            />
            {option}
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-sm text-muted">
        <span>{minLabel}</span>
        <span>{maxLabel}</span>
      </div>
    </div>
  );
}

export function PatternPreview() {
  const { title, looksLike } = getPattern("manipulation");
  return (
    <div className="w-full max-w-md">
      <p className="mb-2 text-lg font-bold">{title}</p>
      <ul className="space-y-2">
        {looksLike.slice(0, 3).map((example) => (
          <li key={example} className="rounded-control border border-line bg-surface px-3 py-2">
            {example}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function GrowthPreview() {
  const tried = [3, 1, 2, 2, 0, 1];
  return (
    <SkillsWheel
      progress={MODULES.map(({ id, exercises }, i) => ({
        module: id,
        tried: tried[i] ?? 0,
        total: exercises.length,
      }))}
    />
  );
}

export function RoundPreview({ instrument }: { instrument: InstrumentSummary }) {
  const examples = [
    { construct: "morality", own: 4.25, others: 3.2 },
    { construct: "sympathy", own: 3.25, others: 3.7 },
  ];
  return (
    <div className="w-full max-w-md space-y-3">
      {examples.map(({ construct, own, others }) => {
        const scores = [{ subscaleId: construct, raw: own, answered: 4, total: 4 }];
        const scale = readResult({ scores }, instrument)[0];
        if (!scale) return null;
        const { min, max } = scale;
        return (
          <div key={construct} className="rounded-control border border-line bg-surface p-3">
            <p className="font-semibold">{getConstruct(construct).title}</p>
            <GapBand row={{ construct, min, max, own: scale, others, gap: null }} />
          </div>
        );
      })}
    </div>
  );
}
