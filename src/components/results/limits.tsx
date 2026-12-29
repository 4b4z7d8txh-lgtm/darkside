import { useTranslations } from "next-intl";
import { Notice } from "@/components/ui/notice";

/** One line near the top of every page with scores. The full list sits lower down. */
export function LimitsSummary() {
  const t = useTranslations("Results.limits");
  return (
    <p className="prose-measure">
      {t.rich("summary", {
        link: (chunks) => (
          <a href="#limits" className="link">
            {chunks}
          </a>
        ),
      })}
    </p>
  );
}

/** The full limits, shown on every page that shows a score. */
export function LimitsNotice() {
  const t = useTranslations("Results.limits");
  return (
    <Notice id="limits" tone="note" title={t("title")}>
      <ul className="list-disc space-y-1.5 pl-5">
        <li>{t("selfReport")}</li>
        <li>{t("desirability")}</li>
        <li>{t("snapshot")}</li>
        <li>{t("notDiagnosis")}</li>
        <li>{t("notProof")}</li>
      </ul>
    </Notice>
  );
}
