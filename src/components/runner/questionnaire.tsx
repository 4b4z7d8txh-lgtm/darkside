"use client";

import type { Route } from "next";
import { useFormatter, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ConsentGate } from "@/components/consent/consent-gate";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LoadingBlock, PageHeader } from "@/components/ui/page";
import type { InstrumentFile } from "@/lib/instruments/schema";
import { randomId, randomSeed } from "@/lib/random";
import {
  dropDraft,
  finishDraft,
  newDraft,
  putDraft,
  saveResult,
  usableDraft,
} from "@/lib/session/questionnaire";
import type { Draft } from "@/lib/store/schema";
import { useMirror } from "@/lib/store/use-mirror";
import { ModeMismatch } from "./mode-mismatch";
import { Questions } from "./questions";

export function Questionnaire({ instrument }: { instrument: InstrumentFile }) {
  const t = useTranslations("Runner");
  const common = useTranslations("Common");
  const format = useFormatter();
  const router = useRouter();
  const mirror = useMirror();
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);

  if (!mirror.ready || finished) {
    return <LoadingBlock label={finished ? t("scoring") : common("loading")} />;
  }
  const { mode, snapshot, store } = mirror;
  if (instrument.mode !== mode) return <ModeMismatch questionnaire={instrument.mode} />;

  const draft = usableDraft(snapshot.state, instrument);

  const finish = (last: Draft) => {
    const result = finishDraft(instrument, last, mode, randomId(), new Date());
    setFinished(true);
    store.update((state) => saveResult(state, result));
    router.replace(`/results/${result.id}`);
  };

  const begin = (fresh: boolean) => {
    if (fresh || !draft) {
      store.update((state) =>
        putDraft(dropDraft(state, instrument.id), newDraft(instrument, randomSeed(), new Date())),
      );
    }
    setRunning(true);
  };

  if (running && draft) {
    return (
      <Questions
        instrument={instrument}
        draft={draft}
        onChange={(next) => store.update((state) => putDraft(state, next))}
        onFinish={finish}
      />
    );
  }

  const topics = [...new Set(instrument.items.flatMap((item) => item.topics ?? []))];
  const answered = draft ? Object.keys(draft.answers).length : 0;
  const promptCount = instrument.items.length + instrument.attentionChecks.length;

  return (
    <>
      <PageHeader title={instrument.name} intro={instrument.measures} />
      <ConsentGate next={`/assess/${instrument.id}` as Route}>
        <Card>
          <h2 className="text-xl font-bold">{t("howTitle")}</h2>
          <p className="mt-2 text-lg">{instrument.instructions}</p>
          <ul className="mt-5 list-disc space-y-2 pl-5 text-muted">
            <li>
              {t("length", { count: instrument.items.length, minutes: instrument.minutes })}
            </li>
            {topics.length > 0 ? (
              <li>
                {t("topics", { topics: format.list(topics.map((topic) => t(`topic.${topic}`))) })}
              </li>
            ) : null}
            <li>{t("skipNote")}</li>
            {instrument.attentionChecks.length > 0 ? (
              <li>{t("checkNote", { count: instrument.attentionChecks.length })}</li>
            ) : null}
            <li>{t("privacyNote")}</li>
          </ul>

          {draft && answered > 0 ? (
            <div className="mt-6 border-t border-line pt-5">
              <p className="mb-4 font-semibold">
                {t("resumeNote", { answered, total: promptCount })}
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button onClick={() => begin(false)}>{t("resume")}</Button>
                <Button variant="secondary" onClick={() => begin(true)}>
                  {t("restart")}
                </Button>
              </div>
            </div>
          ) : (
            <Button className="mt-6 w-full sm:w-auto" onClick={() => begin(true)}>
              {t("begin")}
            </Button>
          )}
        </Card>
      </ConsentGate>
    </>
  );
}
