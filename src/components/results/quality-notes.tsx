"use client";

import { useFormatter, useTranslations } from "next-intl";
import { Notice } from "@/components/ui/notice";
import type { Result } from "@/lib/store/schema";

/** Advice on how much weight to give a result. It never changes a score. */
export function QualityNotes({
  quality,
  minSecondsPerItem,
}: {
  quality: Result["quality"];
  minSecondsPerItem: number;
}) {
  const t = useTranslations("Results.quality");
  const format = useFormatter();
  if (quality.flags.length === 0) return null;
  return (
    <Notice tone="plain" title={t("title")}>
      <ul className="list-disc space-y-1.5 pl-5">
        {quality.flags.map((flag) => (
          <li key={flag}>
            {t(flag, {
              seconds: format.number(quality.secondsPerItem ?? 0, { maximumFractionDigits: 1 }),
              limit: minSecondsPerItem,
              missed: quality.attentionMissed,
              total: quality.attentionTotal,
              skipped: quality.skipped,
            })}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-muted">{t("noChange")}</p>
    </Notice>
  );
}
