"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Button, LinkButton } from "@/components/ui/button";
import type { SupportTopic } from "@/lib/instruments/schema";
import { topicsInText } from "@/lib/support/phrases";
import { ContactLines } from "./contacts";

/** Long enough that nothing pops up in the middle of a sentence. */
const PAUSE_MS = 1200;

/**
 * Phone numbers next to a text box when the words in it suggest they could help. Never blocks
 * anything. The check runs here, and its answer is forgotten when the page closes.
 */
export function WritingSupport({ text }: { text: string }) {
  const t = useTranslations("SupportPrompt");
  const [topics, setTopics] = useState<SupportTopic[]>([]);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (hidden) return;
    const timer = setTimeout(() => setTopics(topicsInText(text)), PAUSE_MS);
    return () => clearTimeout(timer);
  }, [text, hidden]);

  return (
    <div role="status">
      {topics.length > 0 && !hidden ? (
        <div className="mt-3 rounded-card border border-brand bg-brand-soft p-5">
          <p className="text-lg font-bold">{t("title")}</p>
          {topics.map((topic) => (
            <p key={topic} className="mt-2">
              {t(`writing.${topic as "distress" | "self-harm" | "being-hurt" | "hurting-others"}`)}
            </p>
          ))}
          <div className="my-4">
            <ContactLines topics={topics} />
          </div>
          <div className="flex flex-wrap gap-3">
            <LinkButton href="/support" variant="secondary">
              {t("action")}
            </LinkButton>
            <Button variant="secondary" onClick={() => setHidden(true)}>
              {t("writing.hide")}
            </Button>
          </div>
          <p className="mt-3 text-sm">{t("writing.why")}</p>
        </div>
      ) : null}
    </div>
  );
}
