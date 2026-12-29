"use client";

import type { Route } from "next";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { Button, LinkButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Choice, FieldError } from "@/components/ui/field";
import { useLocalDate } from "@/i18n/use-local-date";
import { randomId } from "@/lib/random";
import { startRound, type Problem } from "@/lib/round/api";
import { OBSERVED, OPEN_DAYS } from "@/lib/round/rules";
import type { Result, Round } from "@/lib/store/schema";
import { TabOnly } from "./tab-only";
import { useProblem } from "./use-problem";

export function StartRound({
  again,
  own,
  tabOnly,
  onStart,
}: {
  /** Whether there has been a round before. */
  again: boolean;
  /** The person's own latest answers to the same statements. */
  own: Result | null;
  /** Whether this browser forgets everything when the tab closes. */
  tabOnly: boolean;
  onStart: (round: Round) => void;
}) {
  const t = useTranslations("Round");
  const localDate = useLocalDate();
  const problemText = useProblem();
  const box = useRef<HTMLInputElement>(null);
  const [promised, setPromised] = useState(false);
  const [missing, setMissing] = useState(false);
  const [working, setWorking] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);

  if (!own) {
    return (
      <Card>
        <h2 className="text-xl font-bold">{t("own.title")}</h2>
        <p className="mt-2 mb-5">{t("own.body")}</p>
        <LinkButton href={`/assess/${OBSERVED.live}` as Route}>{t("own.action")}</LinkButton>
      </Card>
    );
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!promised) {
      setMissing(true);
      box.current?.focus();
      return;
    }
    setWorking(true);
    setProblem(null);
    const reply = await startRound();
    setWorking(false);
    if (!reply.ok) return setProblem(reply.problem);
    onStart({
      id: randomId(),
      instrumentId: OBSERVED.live,
      createdAt: new Date().toISOString(),
      ...reply.data,
      answered: 0,
      closed: null,
    });
  };

  return (
    <Card>
      <form onSubmit={(event) => void submit(event)} noValidate>
        <h2 className="text-xl font-bold">{t(again ? "start.titleAgain" : "start.title")}</h2>
        <p className="mt-2">{t("own.done", { date: localDate(own.completedAt) })}</p>
        <p className="mt-3">{t("start.who")}</p>
        <p className="mt-3">
          {t.rich("start.server", {
            days: OPEN_DAYS,
            link: (chunks) => (
              <Link href="/privacy#round" className="link">
                {chunks}
              </Link>
            ),
          })}
        </p>
        {tabOnly ? <TabOnly /> : null}
        <div className="mt-5">
          <Choice
            ref={box}
            type="checkbox"
            name="promise"
            label={t("start.promise")}
            checked={promised}
            invalid={missing && !promised}
            aria-describedby={missing && !promised ? "promise-error" : undefined}
            onChange={(event) => setPromised(event.target.checked)}
          />
          {missing && !promised ? (
            <FieldError id="promise-error">{t("start.promiseError")}</FieldError>
          ) : null}
        </div>
        <Button type="submit" className="mt-5 w-full sm:w-auto" disabled={working}>
          {working ? t("start.working") : t("start.action")}
        </Button>
        <p role="alert" className="font-semibold text-danger not-empty:mt-3">
          {problem ? problemText(problem) : null}
        </p>
      </form>
    </Card>
  );
}
