"use client";

import { ArrowRight, CalendarCheck, FlaskConical, NotebookPen } from "lucide-react";
import type { Route } from "next";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { DataLink } from "@/components/privacy/data-link";
import { FindingList } from "@/components/results/findings";
import { LinkButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { getExercise, getModule, getPattern } from "@/content";
import { growthFindings } from "@/content/en-GB/growth";
import { cn } from "@/lib/cn";
import { EXERCISES, exercisePath } from "@/lib/growth/modules";
import {
  checkInStatus,
  moduleProgress,
  openExperiments,
  suggestFromScores,
} from "@/lib/growth/progress";
import { latestScores } from "@/lib/impact/patterns";
import type { Citations, InstrumentSummary } from "@/lib/instruments/registry";
import { emptyGrowth } from "@/lib/store/schema";
import { useMirror } from "@/lib/store/use-mirror";
import { ModuleIcon } from "./module-icon";
import { SkillsWheel } from "./skills-wheel";

const TOOLS = [
  { id: "checkIn", href: "/growth/check-in", icon: CalendarCheck },
  { id: "experiments", href: "/growth/experiments", icon: FlaskConical },
  { id: "journal", href: "/growth/journal", icon: NotebookPen },
] as const;

const CARD_LINK = "font-bold after:absolute after:inset-0 after:rounded-card";
const LINKED_CARD =
  "relative h-full transition-[transform,border-color] duration-150 hover:-translate-y-0.5 hover:border-brand";

export function GrowthHome({
  instruments,
  citations,
}: {
  instruments: InstrumentSummary[];
  citations: Citations;
}) {
  const t = useTranslations("Growth");
  const mirror = useMirror();
  // The empty program is a fair first picture, so nothing has to wait for the saved data.
  const growth = mirror.ready ? mirror.snapshot.state.growth : emptyGrowth();
  const progress = moduleProgress(growth.done);
  const tried = progress.reduce((sum, module) => sum + module.tried, 0);
  const total = progress.reduce((sum, module) => sum + module.total, 0);
  const suggestions = mirror.ready
    ? suggestFromScores(latestScores(mirror.snapshot.state.results, instruments))
    : [];

  return (
    <>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[3fr_2fr]">
        <ThisWeek />
        <Card className="flex flex-col items-center gap-x-6 gap-y-4 sm:flex-row lg:flex-col">
          <SkillsWheel progress={progress} />
          <div className="w-full">
            <h2 className="text-xl font-bold">{t("tried.title")}</h2>
            <p className="mt-1 font-semibold">{t("tried.count", { tried, total })}</p>
            <p className="mt-1 text-muted">
              {tried === 0 ? t("tried.none") : tried < total ? t("tried.some") : t("tried.all")}
            </p>
          </div>
        </Card>
      </div>

      {suggestions.length > 0 ? (
        <section aria-labelledby="suggested" className="mt-12">
          <h2 id="suggested" className="text-2xl font-bold">
            {t("suggested.title")}
          </h2>
          <p className="prose-measure mt-1 mb-4 text-muted">{t("suggested.body")}</p>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {suggestions.map(({ pattern, exercise }) => (
              <li key={pattern}>
                <Card className={cn(LINKED_CARD, "group flex items-center gap-4")}>
                  <div className="mr-auto">
                    <Link href={exercisePath(exercise) as Route} className={CARD_LINK}>
                      {getExercise(exercise).title}
                    </Link>
                    <p className="text-muted">
                      {t("suggested.for", { pattern: getPattern(pattern).title })}
                    </p>
                  </div>
                  <ArrowRight
                    aria-hidden="true"
                    className="size-5 shrink-0 text-brand transition-transform group-hover:translate-x-0.5"
                  />
                </Card>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="modules" className="mt-12">
        <h2 id="modules" className="mb-4 text-2xl font-bold">
          {t("modules.title")}
        </h2>
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {progress.map((item) => {
            const text = getModule(item.module);
            return (
              <li key={item.module}>
                <Card className={cn(LINKED_CARD, "flex flex-col")}>
                  <ModuleIcon module={item.module} className="mb-3 size-7 text-brand" />
                  <h3 className="text-lg">
                    <Link href={`/growth/${item.module}` as Route} className={CARD_LINK}>
                      {text.title}
                    </Link>
                  </h3>
                  <p className="mt-1 mb-3">{text.summary}</p>
                  <p className="mt-auto text-muted">
                    {t("modules.progress", { tried: item.tried, total: item.total })}
                  </p>
                </Card>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="tools" className="mt-12">
        <h2 id="tools" className="mb-4 text-2xl font-bold">
          {t("tools.title")}
        </h2>
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {TOOLS.map(({ id, href, icon: Icon }) => (
            <li key={id}>
              <Card className={LINKED_CARD}>
                <Icon aria-hidden="true" className="mb-3 size-7 text-brand" />
                <h3 className="text-lg">
                  <Link href={href} className={CARD_LINK}>
                    {t(`tools.${id}.title`)}
                  </Link>
                </h3>
                <p className="mt-1">{t(`tools.${id}.body`)}</p>
              </Card>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="evidence" className="mt-12">
        <h2 id="evidence" className="mb-3 text-2xl font-bold">
          {t("evidence")}
        </h2>
        <div className="prose-measure">
          <FindingList findings={growthFindings} citations={citations} />
        </div>
      </section>

      <Notice tone="brand" title={t("help.title")} className="mt-12">
        <p>{t("help.body")}</p>
        <LinkButton href="/professional-help" variant="secondary" className="mt-4">
          {t("help.action")}
        </LinkButton>
      </Notice>
      <DataLink />
    </>
  );
}

/** What's open right now. It never counts missed weeks. */
function ThisWeek() {
  const t = useTranslations("Growth.week");
  const common = useTranslations("Common");
  const mirror = useMirror();
  const [now] = useState(() => new Date());
  if (!mirror.ready) {
    return (
      <Card>
        <h2 className="text-2xl font-bold">{t("title")}</h2>
        <p role="status" className="mt-2 text-muted">
          {common("loading")}
        </p>
      </Card>
    );
  }

  const { checkIns, experiments, unsaved } = mirror.snapshot.state.growth;
  const status = checkInStatus(checkIns, now);
  const waiting = openExperiments(experiments).length;
  const started = EXERCISES.filter((exercise) => unsaved[exercise.id]);
  return (
    <Card>
      <h2 className="text-2xl font-bold">{t("title")}</h2>
      <p className="mt-2 mb-4 text-lg">
        {status.daysAgo === null ? t("firstTime") : t("ago", { days: status.daysAgo })}
      </p>
      <LinkButton href="/growth/check-in" variant={status.ready ? "primary" : "secondary"}>
        {status.ready ? t("checkIn") : t("seeCheckIns")}
      </LinkButton>
      {waiting > 0 ? (
        <Todo text={t("experiments", { count: waiting })}>
          <TodoLink href="/growth/experiments">{t("seeExperiments", { count: waiting })}</TodoLink>
        </Todo>
      ) : null}
      {started.length > 0 ? (
        <Todo text={t("unfinished", { count: started.length })}>
          {started.map((exercise) => (
            <TodoLink key={exercise.id} href={exercisePath(exercise.id) as Route}>
              {t("carryOn", { title: getExercise(exercise.id).title })}
            </TodoLink>
          ))}
        </Todo>
      ) : null}
    </Card>
  );
}

function Todo({ text, children }: { text: string; children: ReactNode }) {
  return (
    <div className="mt-5 border-t border-line pt-4">
      <p>{text}</p>
      <div className="flex flex-col items-start">{children}</div>
    </div>
  );
}

function TodoLink({ href, children }: { href: Route; children: ReactNode }) {
  return (
    <Link href={href} className="link inline-flex min-h-11 items-center gap-1.5 font-semibold">
      {children}
      <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
    </Link>
  );
}
