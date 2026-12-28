import { useTranslations } from "next-intl";

/** Explains the marks in the score charts. One key serves every chart on the page. */
export function BandKey({ showTypical = true }: { showTypical?: boolean }) {
  const t = useTranslations("Results.key");
  return (
    <ul className="mb-5 flex flex-wrap gap-x-6 gap-y-2 text-muted">
      <li className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="size-3.5 rounded-full bg-chart-you forced-color-adjust-none"
        />
        {t("score")}
      </li>
      {showTypical ? (
        <>
          <li className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-2 w-7 rounded-full bg-chart-you/45 forced-color-adjust-none"
            />
            {t("band")}
          </li>
          <li className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-5 w-7 rounded-sm bg-chart-group/30 forced-color-adjust-none"
            />
            {t("typical")}
          </li>
        </>
      ) : null}
    </ul>
  );
}
