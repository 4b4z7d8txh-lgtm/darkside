import { useTranslations } from "next-intl";
import { OthersMark } from "@/components/round/gap-band";

/** Explains the marks in the score charts. One key serves every chart on the page. */
export function BandKey({
  showTypical = true,
  showRange = showTypical,
  others,
}: {
  showTypical?: boolean;
  showRange?: boolean;
  /** Names the mark for other people's average, on pages that have one. */
  others?: string;
}) {
  const t = useTranslations("Results.key");
  // A lone dot on a line needs no key.
  if (!showTypical && !showRange && !others) return null;
  return (
    <ul className="mb-5 flex flex-wrap gap-x-6 gap-y-2 text-muted">
      <li className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="size-3.5 rounded-full bg-chart-you forced-color-adjust-none"
        />
        {t("score")}
      </li>
      {showRange ? (
        <li className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="h-2 w-7 rounded-full bg-chart-you/45 forced-color-adjust-none"
          />
          {t("band")}
        </li>
      ) : null}
      {showTypical ? (
        <li className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="h-5 w-7 rounded-sm bg-chart-group/30 forced-color-adjust-none"
          />
          {t("typical")}
        </li>
      ) : null}
      {others ? (
        <li className="flex items-center gap-2">
          <OthersMark />
          {others}
        </li>
      ) : null}
    </ul>
  );
}
