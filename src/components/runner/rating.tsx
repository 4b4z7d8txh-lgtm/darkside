import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";
import type { Answer, InstrumentFile } from "@/lib/instruments/schema";

/** One statement with its response scale, built from ordinary radio buttons. */
export function Rating({
  id,
  number,
  text,
  scale,
  value,
  missing,
  onAnswer,
}: {
  id: string;
  number: number;
  text: string;
  scale: InstrumentFile["responseScale"];
  value: Answer | undefined;
  missing: boolean;
  onAnswer: (answer: number) => void;
}) {
  const t = useTranslations("Runner");
  const options = Array.from({ length: scale.max - scale.min + 1 }, (_, i) => scale.min + i);
  const endLabel = (option: number) =>
    option === scale.min ? scale.minLabel : option === scale.max ? scale.maxLabel : null;

  return (
    <fieldset
      className={cn(
        "rounded-card border bg-surface p-4 sm:p-6",
        missing ? "border-danger" : "border-line",
      )}
      aria-describedby={missing ? `${id}-missing` : undefined}
    >
      <legend className="float-left mb-4 w-full text-lg leading-snug font-medium">
        <span className="mr-2 text-muted">{number}.</span>
        {text}
      </legend>
      {missing ? (
        <p id={`${id}-missing`} className="clear-both mb-3 font-semibold text-danger">
          {t("missingHere")}
        </p>
      ) : null}
      {value === null ? <p className="clear-both mb-3 text-muted">{t("skippedHere")}</p> : null}
      <div
        className="clear-both grid gap-1.5 sm:gap-2"
        style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      >
        {options.map((option) => (
          <label
            key={option}
            className="flex min-h-16 cursor-pointer flex-col items-center justify-center gap-1 rounded-control border border-control py-2 transition-colors hover:bg-sunken has-checked:border-brand has-checked:bg-brand-soft has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand"
          >
            <input
              type="radio"
              id={`${id}-${option}`}
              name={id}
              value={option}
              checked={value === option}
              onChange={() => onAnswer(option)}
              className="size-5 accent-brand outline-none"
            />
            <span className="font-semibold">
              {option}
              {endLabel(option) ? <span className="sr-only">, {endLabel(option)}</span> : null}
            </span>
          </label>
        ))}
      </div>
      <div aria-hidden="true" className="mt-2 flex justify-between gap-4 text-sm text-muted">
        <span>{scale.minLabel}</span>
        <span className="text-right">{scale.maxLabel}</span>
      </div>
    </fieldset>
  );
}
