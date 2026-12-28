"use client";

import type { Route } from "next";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { LinkButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LoadingBlock } from "@/components/ui/page";
import { useLocalDate } from "@/i18n/use-local-date";
import type { InstrumentSummary } from "@/lib/instruments/registry";
import { useMirror } from "@/lib/store/use-mirror";

export function ResultList({ instruments }: { instruments: InstrumentSummary[] }) {
  const t = useTranslations("Results");
  const common = useTranslations("Common");
  const localDate = useLocalDate();
  const mirror = useMirror();
  if (!mirror.ready) return <LoadingBlock label={common("loading")} />;

  const results = [...mirror.snapshot.state.results].reverse();
  if (results.length === 0) {
    return (
      <Card>
        <h2 className="text-xl font-bold">{t("emptyTitle")}</h2>
        <p className="mt-2 mb-5 text-muted">{t("emptyBody")}</p>
        <LinkButton href="/assess">{t("toAssess")}</LinkButton>
      </Card>
    );
  }
  return (
    <ul className="divide-y divide-line border-y border-line">
      {results.map((result) => (
        <li key={result.id} className="flex flex-wrap items-baseline justify-between gap-x-6 py-4">
          <Link href={`/results/${result.id}` as Route} className="link text-lg font-semibold">
            {instruments.find((entry) => entry.id === result.instrumentId)?.name ??
              result.instrumentId}
          </Link>
          <span className="text-muted">
            {localDate(result.completedAt)}
          </span>
        </li>
      ))}
    </ul>
  );
}
