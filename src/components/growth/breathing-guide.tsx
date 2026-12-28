"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

const IN = 4;
const OUT = 6;
const TOTAL = 180;

/** In for four, out for six. Starts only when asked, and can be stopped at any moment. */
export function BreathingGuide() {
  const t = useTranslations("Growth.breathing");
  const [seconds, setSeconds] = useState<number | null>(null);
  const running = seconds !== null && seconds < TOTAL;

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setSeconds((value) => (value === null ? null : value + 1)), 1000);
    return () => clearInterval(timer);
  }, [running]);

  const position = (seconds ?? 0) % (IN + OUT);
  const breathingIn = running && position < IN;
  return (
    <section
      aria-label={t("title")}
      className="flex flex-wrap items-center gap-5 rounded-card border border-line bg-sunken p-5"
    >
      <div aria-hidden="true" className="grid size-24 shrink-0 place-items-center">
        <span
          className={cn(
            "col-start-1 row-start-1 size-24 rounded-full bg-chart-you/35 transition-transform ease-in-out motion-reduce:transition-none",
            breathingIn
              ? "scale-100 duration-[4000ms]"
              : running
                ? "scale-50 duration-[6000ms]"
                : "scale-50 duration-500",
          )}
        />
        <span className="col-start-1 row-start-1 text-2xl font-bold tabular-nums">
          {running ? (breathingIn ? position + 1 : position - IN + 1) : null}
        </span>
      </div>
      <div className="min-w-36 flex-1">
        <p aria-live="polite" className="mb-3 text-lg font-semibold">
          {running
            ? breathingIn
              ? t("in")
              : t("out")
            : seconds === null
              ? t("ready")
              : t("finished")}
        </p>
        <Button variant="secondary" onClick={() => setSeconds(running ? null : 0)}>
          {running ? t("stop") : t("start")}
        </Button>
      </div>
    </section>
  );
}
