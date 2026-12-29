"use client";

import { ArrowRight, Lock } from "lucide-react";
import type { Route } from "next";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { LoadingBlock } from "@/components/ui/page";
import { cn } from "@/lib/cn";
import { closedBecauseOf } from "@/lib/instruments/gate";
import type { InstrumentSummary } from "@/lib/instruments/registry";
import type { Family } from "@/lib/instruments/schema";
import { useMirror } from "@/lib/store/use-mirror";

const FAMILY_ORDER: Family[] = ["dark-core", "dark-traits", "impact", "context", "demo"];

export function InstrumentList({ instruments }: { instruments: InstrumentSummary[] }) {
  const t = useTranslations("Assess");
  const common = useTranslations("Common");
  const mirror = useMirror();
  if (!mirror.ready) return <LoadingBlock label={common("loading")} />;

  const { drafts } = mirror.snapshot.state;
  const isStarted = (id: string) => Object.keys(drafts[id]?.answers ?? {}).length > 0;
  const shown = instruments.filter((instrument) => instrument.mode === mirror.mode);

  return (
    <div className="space-y-12">
      {FAMILY_ORDER.map((family) => {
        const members = shown.filter((instrument) => instrument.family === family);
        if (members.length === 0) return null;
        const lengths = members.filter((instrument) => instrument.lengthLabel);
        const others = members.filter((instrument) => !instrument.lengthLabel);
        return (
          <section
            key={family}
            aria-labelledby={`family-${family}`}
            className="flex flex-col"
          >
            <h2 id={`family-${family}`} className="text-2xl font-bold">
              {t(`family.${family}.title`)}
            </h2>
            <p className="prose-measure mt-1 mb-4 text-muted">{t(`family.${family}.intro`)}</p>
            {lengths.length > 0 ? <LengthPicker forms={lengths} isStarted={isStarted} /> : null}
            {others.length > 0 ? (
              <ul
                className={cn(
                  "grid grow gap-4",
                  others.length === 2 && "md:grid-cols-2",
                  others.length > 2 && "md:grid-cols-3",
                )}
              >
                {others.map((instrument) => (
                  <li key={instrument.id}>
                    <InstrumentCard instrument={instrument} started={isStarted(instrument.id)} />
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}

const isBlocked = (instrument: InstrumentSummary) =>
  instrument.mode === "live" && instrument.blockReasons.length > 0;

const LINKED =
  "group relative transition-[transform,border-color] duration-150 hover:-translate-y-0.5 hover:border-brand";

/** The link covers the whole card, so the card is one large target with one name. */
function CoverLink({ instrument, label }: { instrument: InstrumentSummary; label: string }) {
  return (
    <Link
      href={`/assess/${instrument.id}` as Route}
      className="after:absolute after:inset-0 after:rounded-card"
    >
      {label}
    </Link>
  );
}

function Action({ started }: { started: boolean }) {
  const t = useTranslations("Assess");
  return (
    <p aria-hidden="true" className="mt-auto flex items-center gap-2 pt-4 font-semibold text-brand">
      {started ? t("continue") : t("open")}
      <ArrowRight className="size-5 transition-transform group-hover:translate-x-0.5" />
    </p>
  );
}

function Blocked({ instrument }: { instrument: InstrumentSummary }) {
  const t = useTranslations("Assess");
  return (
    <p className="mt-3 flex items-start gap-2 text-muted">
      <Lock className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      {t("blocked", { why: closedBecauseOf(instrument.blockReasons) })}
    </p>
  );
}

function LengthPicker({
  forms,
  isStarted,
}: {
  forms: InstrumentSummary[];
  isStarted: (id: string) => boolean;
}) {
  const t = useTranslations("Assess");
  const byLength = [...forms].sort((a, b) => a.itemCount - b.itemCount);
  return (
    <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {byLength.map((form) => (
        <li key={form.id}>
          <Card className={cn("flex h-full flex-col", !isBlocked(form) && LINKED)}>
            <h3 className="text-xl font-bold">
              {isBlocked(form) ? (
                form.lengthLabel
              ) : (
                <CoverLink instrument={form} label={form.lengthLabel ?? form.name} />
              )}
            </h3>
            <p className="mt-1 text-muted">
              {t("length", { count: form.itemCount, minutes: form.minutes })}
            </p>
            {isBlocked(form) ? (
              <Blocked instrument={form} />
            ) : (
              <>
                <p className="mt-3">{form.norms.length > 0 ? t("withNorms") : t("withoutNorms")}</p>
                <Action started={isStarted(form.id)} />
              </>
            )}
          </Card>
        </li>
      ))}
    </ul>
  );
}

function InstrumentCard({
  instrument,
  started,
}: {
  instrument: InstrumentSummary;
  started: boolean;
}) {
  const t = useTranslations("Assess");
  const blocked = isBlocked(instrument);
  return (
    <Card className={cn("flex h-full flex-col", !blocked && LINKED)}>
      <h3 className="text-xl font-bold">
        {blocked ? instrument.name : <CoverLink instrument={instrument} label={instrument.name} />}
      </h3>
      <p className="mt-1 text-muted">
        {t("length", { count: instrument.itemCount, minutes: instrument.minutes })}
      </p>
      <p className="mt-3">{instrument.measures}</p>
      {blocked ? <Blocked instrument={instrument} /> : <Action started={started} />}
    </Card>
  );
}
