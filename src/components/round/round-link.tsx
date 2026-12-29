import { Users } from "lucide-react";
import { useTranslations } from "next-intl";
import { LinkButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

/** Leads from someone's own scores to the view of other people. */
export function RoundLink() {
  const t = useTranslations("Round.link");
  return (
    <Card>
      <h2 className="text-xl font-bold">{t("title")}</h2>
      <p className="prose-measure mt-2 mb-4">{t("body")}</p>
      <LinkButton href="/360" variant="secondary">
        <Users aria-hidden="true" />
        {t("action")}
      </LinkButton>
    </Card>
  );
}
