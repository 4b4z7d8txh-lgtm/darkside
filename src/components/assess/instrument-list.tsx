"use client";

import { ArrowRight, Lock } from "lucide-react";
import type { Route } from "next";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { LoadingBlock } from "@/components/ui/page";
import type { InstrumentSummary } from "@/lib/instruments/registry";
import { useMirror } from "@/lib/store/use-mirror";

export function InstrumentList({ instruments }: { instruments: InstrumentSummary[] }) {
  const t = useTranslations("Assess");
  const common = useTranslations("Common");
  const mirror = useMirror();
  if (!mirror.ready) return <LoadingBlock label={common("loading")} />;

  const { drafts } = mirror.snapshot.state;
  const shown = instruments.filter((instrument) => instrument.mode === mirror.mode);

  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {shown.map((instrument) => {
        const blocked = instrument.mode === "live" && instrument.blockReasons.length > 0;
        const started = Object.keys(drafts[instrument.id]?.answers ?? {}).length > 0;
        return (
          <li key={instrument.id}>
            <Card
              className={
                blocked
                  ? "h-full"
                  : "group relative h-full transition-[transform,border-color] duration-150 hover:-translate-y-0.5 hover:border-brand"
              }
            >
              <h3 className="text-xl font-bold">
                {blocked ? (
                  instrument.name
                ) : (
                  <Link
                    href={`/assess/${instrument.id}` as Route}
                    className="after:absolute after:inset-0 after:rounded-card"
                  >
                    {instrument.name}
                  </Link>
                )}
              </h3>
              <p className="mt-1 text-muted">
                {t("length", { count: instrument.itemCount, minutes: instrument.minutes })}
              </p>
              <p className="mt-3">{instrument.measures}</p>
              {blocked ? (
                <p className="mt-4 flex items-start gap-2 text-muted">
                  <Lock className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                  {t("blocked")}
                </p>
              ) : (
                <p
                  aria-hidden="true"
                  className="mt-4 flex items-center gap-2 font-semibold text-brand"
                >
                  {started ? t("continue") : t("open")}
                  <ArrowRight className="size-5 transition-transform group-hover:translate-x-0.5" />
                </p>
              )}
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
