"use client";

import { CircleCheck } from "lucide-react";
import type { Route } from "next";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { FindingList } from "@/components/results/findings";
import { Card } from "@/components/ui/card";
import { getExercise, getModule } from "@/content";
import { exercisePath, findModule, type ModuleId } from "@/lib/growth/modules";
import { triedExercises } from "@/lib/growth/progress";
import type { Citations } from "@/lib/instruments/registry";
import { useMirror } from "@/lib/store/use-mirror";
import { SafetyNotice } from "./safety-notice";

export function ModuleView({ module, citations }: { module: ModuleId; citations: Citations }) {
  const t = useTranslations("Growth");
  const mirror = useMirror();
  const text = getModule(module);
  const exercises = findModule(module)?.exercises ?? [];
  const tried = triedExercises(mirror.ready ? mirror.snapshot.state.growth.done : []);

  return (
    <>
      {text.safety ? (
        <div className="mb-10">
          <SafetyNotice text={text.safety} />
        </div>
      ) : null}

      <section aria-labelledby="exercises">
        <h2 id="exercises" className="mb-4 text-2xl font-bold">
          {t("module.exercises")}
        </h2>
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {exercises.map((exercise) => {
            const { title, intro } = getExercise(exercise.id);
            return (
              <li key={exercise.id}>
                <Card className="relative flex h-full flex-col transition-[transform,border-color] duration-150 hover:-translate-y-0.5 hover:border-brand">
                  <h3 className="text-lg">
                    <Link
                      href={exercisePath(exercise.id) as Route}
                      className="font-bold after:absolute after:inset-0 after:rounded-card"
                    >
                      {title}
                    </Link>
                  </h3>
                  <p className="mt-1 mb-3">{intro}</p>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4">
                    <p className="text-muted">
                      {t(`exercise.kind.${exercise.kind}`)}.{" "}
                      {t("exercise.length", {
                        minutes: exercise.minutes,
                        days: exercise.days ?? 1,
                      })}
                      .
                    </p>
                    {tried.has(exercise.id) ? (
                      <p className="flex items-center gap-1.5 font-semibold">
                        <CircleCheck aria-hidden="true" className="size-5 text-brand" />
                        {t("exercise.tried")}
                      </p>
                    ) : null}
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-12">
        <section aria-labelledby="research">
          <h2 id="research" className="mb-3 text-2xl font-bold">
            {t("module.research")}
          </h2>
          <FindingList findings={text.findings} citations={citations} />
          <h3 className="mt-6 mb-1 text-lg font-bold">{t("module.certainty")}</h3>
          <p>{text.certainty}</p>
        </section>
        <section aria-labelledby="prompts">
          <h2 id="prompts" className="mb-3 text-2xl font-bold">
            {t("module.prompts")}
          </h2>
          <ul className="divide-y divide-line border-y border-line">
            {text.prompts.map((prompt) => (
              <li key={prompt.id} className="py-4">
                <p id={`prompt-${prompt.id}`} className="text-lg">
                  {prompt.text}
                </p>
                <Link
                  href={`/growth/journal?prompt=${prompt.id}`}
                  id={`write-${prompt.id}`}
                  aria-labelledby={`write-${prompt.id} prompt-${prompt.id}`}
                  className="link inline-flex min-h-11 items-center font-semibold"
                >
                  {t("module.write")}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
