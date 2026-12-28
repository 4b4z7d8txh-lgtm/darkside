"use client";

import type { Route } from "next";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { LinkButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LoadingBlock } from "@/components/ui/page";
import { hasConsent } from "@/lib/store/schema";
import { useMirror } from "@/lib/store/use-mirror";

/** Shows its content only once the person has read the terms and agreed to them. */
export function ConsentGate({ next, children }: { next: Route; children: ReactNode }) {
  const t = useTranslations("Start.gate");
  const common = useTranslations("Common");
  const mirror = useMirror();

  if (!mirror.ready) return <LoadingBlock label={common("loading")} />;
  if (hasConsent(mirror.snapshot.state)) return children;
  return (
    <Card>
      <h2 className="text-xl font-bold">{t("title")}</h2>
      <p className="mt-2 mb-5 text-muted">{t("body")}</p>
      <LinkButton href={`/start?next=${encodeURIComponent(next)}`}>{t("action")}</LinkButton>
    </Card>
  );
}
