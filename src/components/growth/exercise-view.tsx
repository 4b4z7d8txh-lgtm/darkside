"use client";

import type { Route } from "next";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FindingList } from "@/components/results/findings";
import { Button, LinkButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { getExercise, getModule } from "@/content";
import { finishExercise, PLAN_FORM, typeUnsaved } from "@/lib/growth/actions";
import { exercisePath, type ExerciseId, type ModuleId } from "@/lib/growth/modules";
import type { Citations } from "@/lib/instruments/registry";
import { randomId } from "@/lib/random";
import { hasConsent } from "@/lib/store/schema";
import { BreathingGuide } from "./breathing-guide";
import { SafetyNotice } from "./safety-notice";
import { useWriting } from "./use-writing";
import { WritingField } from "./writing-field";

export function ExerciseView({
  module,
  exercise,
  citations,
}: {
  module: ModuleId;
  exercise: ExerciseId;
  citations: Citations;
}) {
  const t = useTranslations("Growth.exercise");
  const router = useRouter();
  const text = getExercise(exercise);
  const { mirror, fields, hasText, type, clear } = useWriting(exercise);
  const [finished, setFinished] = useState<{ saved: boolean } | null>(null);
  const doneHeading = useRef<HTMLHeadingElement>(null);
  const needsConsent = mirror.ready && !hasConsent(mirror.snapshot.state);

  useEffect(() => {
    if (finished) doneHeading.current?.focus();
  }, [finished]);

  const finish = () => {
    const parts = text.steps.flatMap(({ write }) =>
      write ? [{ label: write.label, text: fields[write.id] ?? "" }] : [],
    );
    const at = new Date().toISOString();
    mirror.store?.update(
      finishExercise(exercise, text.title, parts, { id: randomId(), at }, randomId()),
    );
    setFinished({ saved: hasText });
  };

  const toExperiment = () => {
    mirror.store?.update(
      typeUnsaved(PLAN_FORM, { situation: fields.if ?? "", action: fields.then ?? "" }),
    );
    router.push("/growth/experiments");
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-12">
      <div className="space-y-8">
        {text.safety ? <SafetyNotice text={text.safety} /> : null}
        {text.caution ? (
          <Notice tone="note" title={t("caution")}>
            <p>{text.caution}</p>
          </Notice>
        ) : null}

        <section aria-labelledby="steps">
          <h2 id="steps" className="mb-5 text-2xl font-bold">
            {t("steps")}
          </h2>
          <ol role="list" className="space-y-7">
            {text.steps.map((step, i) => (
              <li key={step.text} className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-3">
                <span className="grid size-9 place-items-center rounded-full bg-brand-soft font-bold tabular-nums">
                  {i + 1}
                </span>
                <div className="space-y-3 pt-1">
                  <p className="text-lg">{step.text}</p>
                  {step.breathing ? <BreathingGuide /> : null}
                  {step.write && !needsConsent && !finished ? (
                    <WritingField
                      label={step.write.label}
                      value={fields[step.write.id] ?? ""}
                      disabled={!mirror.ready}
                      onChange={(value) => step.write && type(step.write.id, value)}
                    />
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        </section>

        {needsConsent ? (
          <Card>
            <p className="mb-4">{t("gate")}</p>
            <LinkButton href={`/start?next=${encodeURIComponent(exercisePath(exercise))}` as Route}>
              {t("gateAction")}
            </LinkButton>
          </Card>
        ) : finished ? (
          <section
            aria-labelledby="done"
            className="rounded-card border border-brand bg-brand-soft p-5"
          >
            <h2 id="done" ref={doneHeading} tabIndex={-1} className="text-xl font-bold">
              {t("doneTitle")}
            </h2>
            <p className="mt-1">
              {finished.saved ? `${t("doneSaved")} ` : ""}
              {t("doneBody")}
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <LinkButton href={`/growth/${module}` as Route}>
                {t("toModule", { module: getModule(module).title })}
              </LinkButton>
              {finished.saved ? (
                <LinkButton href="/growth/journal" variant="secondary">
                  {t("toJournal")}
                </LinkButton>
              ) : null}
            </div>
          </section>
        ) : (
          <div>
            {text.steps.some((step) => step.write) ? (
              <p className="mb-4 text-muted">{t("stays")}</p>
            ) : null}
            <div className="flex flex-wrap gap-3">
              <Button onClick={finish} disabled={!mirror.ready}>
                {hasText ? t("finishAndSave") : t("finish")}
              </Button>
              {exercise === "if-then" && hasText ? (
                <Button variant="secondary" onClick={toExperiment}>
                  {t("toExperiment")}
                </Button>
              ) : null}
              {hasText ? (
                <Button variant="quiet" onClick={clear}>
                  {t("clear")}
                </Button>
              ) : null}
            </div>
          </div>
        )}
      </div>

      <aside aria-labelledby="research">
        <Card>
          <h2 id="research" className="mb-3 text-lg font-bold">
            {t("research")}
          </h2>
          <FindingList findings={text.findings} citations={citations} />
        </Card>
      </aside>
    </div>
  );
}
