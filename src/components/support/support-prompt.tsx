import { useTranslations } from "next-intl";
import { LinkButton } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import type { SupportTopic } from "@/lib/instruments/schema";
import { ContactLines } from "./contacts";

/** An offer of support, shown when an answer suggests it could be welcome. Never a judgement. */
export function SupportPrompt({ topics }: { topics: readonly SupportTopic[] }) {
  const t = useTranslations("SupportPrompt");
  if (topics.length === 0) return null;
  return (
    <Notice tone="brand" title={t("title")} role="region" aria-label={t("title")}>
      {topics.map((topic) => (
        <p key={topic}>{t(topic)}</p>
      ))}
      <div className="my-4">
        <ContactLines topics={topics} />
      </div>
      <LinkButton href="/support" variant="secondary">
        {t("action")}
      </LinkButton>
    </Notice>
  );
}
