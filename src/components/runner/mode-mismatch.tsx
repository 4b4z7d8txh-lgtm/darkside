"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { sampleState } from "@/content/en-GB/demo";
import type { Mode } from "@/lib/instruments/schema";
import { leaveDemo, startDemo } from "@/lib/store/use-mirror";

/** Demo questions never appear in a real visit, and real questions never appear in the demo. */
export function ModeMismatch({ questionnaire }: { questionnaire: Mode }) {
  const t = useTranslations("Runner.mismatch");
  return (
    <Card>
      <h1 className="text-2xl font-bold">{t(`${questionnaire}.title`)}</h1>
      <p className="mt-2 mb-5 text-muted">{t(`${questionnaire}.body`)}</p>
      <Button
        onClick={() => (questionnaire === "demo" ? startDemo(sampleState(new Date())) : leaveDemo())}
      >
        {t(`${questionnaire}.action`)}
      </Button>
    </Card>
  );
}
