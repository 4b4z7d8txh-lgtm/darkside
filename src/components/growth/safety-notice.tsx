import { useTranslations } from "next-intl";
import { LinkButton } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";

/** When getting in touch with someone could do harm. */
export function SafetyNotice({ text }: { text: string }) {
  const t = useTranslations("Growth.safety");
  return (
    <Notice tone="care" title={t("title")}>
      <p>{text}</p>
      <LinkButton href="/support" variant="secondary" className="mt-4">
        {t("action")}
      </LinkButton>
    </Notice>
  );
}
