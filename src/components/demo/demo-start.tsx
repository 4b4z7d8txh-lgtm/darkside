"use client";

import { ArrowRight } from "lucide-react";
import type { Route } from "next";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page";
import { SAMPLE_RESULT, sampleState } from "@/content/en-GB/demo";
import { startDemo, useMode } from "@/lib/store/use-mirror";

const STOPS = [
  { href: `/results/${SAMPLE_RESULT}` as Route, label: "result" },
  { href: "/results", label: "history" },
  { href: "/impact", label: "impact" },
  { href: "/360", label: "round" },
  { href: "/growth", label: "growth" },
  { href: "/assess", label: "assess" },
] as const;

export function DemoStart() {
  const t = useTranslations("Demo");
  const running = useMode() === "demo";
  const heading = useRef<HTMLHeadingElement>(null);
  const [pressed, setPressed] = useState<"start" | "again" | null>(null);

  // The start button is gone once the demo runs.
  useEffect(() => {
    if (pressed === "start") heading.current?.focus();
  }, [pressed]);

  const press = (button: "start" | "again") => {
    startDemo(sampleState(new Date()));
    setPressed(button);
  };

  if (!running) {
    return (
      <>
        <PageHeader title={t("start.title")} />
        <div className="space-y-4 text-lg">
          <p>{t("start.nonsense")}</p>
          <p>{t("start.sample")}</p>
          <p>{t("start.own")}</p>
        </div>
        <Button className="mt-8" onClick={() => press("start")}>
          {t("start.action")}
        </Button>
      </>
    );
  }
  return (
    <>
      <PageHeader headingRef={heading} title={t("running.title")} intro={t("running.intro")} />
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {STOPS.map(({ href, label }) => (
          <li key={label}>
            <Card className="group relative flex h-full items-center justify-between gap-4 transition-[transform,border-color] duration-150 hover:-translate-y-0.5 hover:border-brand">
              <Link href={href} className="font-bold after:absolute after:inset-0 after:rounded-card">
                {t(`running.${label}`)}
              </Link>
              <ArrowRight
                aria-hidden="true"
                className="size-5 shrink-0 text-brand transition-transform group-hover:translate-x-0.5"
              />
            </Card>
          </li>
        ))}
      </ul>
      <Button variant="secondary" className="mt-8" onClick={() => press("again")}>
        {t("running.again")}
      </Button>
      <p role="status" className="not-empty:mt-3">
        {pressed === "again" ? t("running.restarted") : null}
      </p>
    </>
  );
}
