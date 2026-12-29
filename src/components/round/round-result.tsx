"use client";

import type { Route } from "next";
import { useFormatter, useTranslations } from "next-intl";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { BandKey } from "@/components/results/band-key";
import { FindingList } from "@/components/results/findings";
import { LinkButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Disclosure } from "@/components/ui/disclosure";
import { Notice } from "@/components/ui/notice";
import { getConstruct, getExercise, getRoundFindings } from "@/content";
import { useLocalDate } from "@/i18n/use-local-date";
import { exercisePath } from "@/lib/growth/modules";
import type { Citations } from "@/lib/instruments/registry";
import type { Comparison, Gap } from "@/lib/round/compare";
import type { ClosedRound } from "@/lib/round/state";
import { ComparisonList } from "./comparison-list";

const KIND = "friend-letter";

export function RoundResult({
  round,
  rows,
  citations,
  takeFocus,
  onDelete,
}: {
  round: ClosedRound;
  rows: Comparison[];
  citations: Citations;
  /** Set right after the round was closed. */
  takeFocus: boolean;
  onDelete: () => void;
}) {
  const t = useTranslations("Round.result");
  const format = useFormatter();
  const localDate = useLocalDate();
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (takeFocus) heading.current?.focus();
  }, [takeFocus]);

  const habits = (gap: Gap) =>
    rows.filter((row) => row.gap === gap).map((row) => getConstruct(row.construct).title);
  const [lower, higher, close] = [habits("lower"), habits("higher"), habits("close")];
  const list = (names: string[]) => format.list(names.map((name) => `“${name}”`));

  return (
    <div className="space-y-10">
      <section aria-labelledby="averages">
        <h2 id="averages" ref={heading} tabIndex={-1} className="text-2xl font-bold">
          {t("title")}
        </h2>
        <p className="mt-1 text-muted">
          {t("from", { count: round.answered, date: localDate(round.closed.at) })}
        </p>
        <p className="mt-3">
          {t.rich("rough", {
            link: (chunks) => (
              <a href="#limits" className="link">
                {chunks}
              </a>
            ),
          })}
        </p>
        <div className="prose-measure mt-3 mb-5 space-y-2 text-lg">
          {lower.length ? <p>{t("lower", { habits: list(lower) })}</p> : null}
          {higher.length ? <p>{t("higher", { habits: list(higher) })}</p> : null}
          {close.length ? (
            <p>{lower.length + higher.length ? t("rest") : t("allClose")}</p>
          ) : null}
        </div>
        <BandKey showTypical={false} showRange others={t("others")} />
        <Card>
          <ComparisonList rows={rows} />
        </Card>
      </section>

      <section aria-labelledby="think">
        <h2 id="think" className="text-2xl font-bold">
          {t("questions")}
        </h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5">
          <li>{t("questionSurprise")}</li>
          {lower.length ? (
            <>
              <li>{t("questionLower")}</li>
              <li>{t("questionLower2")}</li>
            </>
          ) : null}
          {higher.length ? <li>{t("questionHigher")}</li> : null}
          <li>{t("questionNext")}</li>
        </ul>
      </section>

      <section aria-labelledby="next">
        <h2 id="next" className="text-2xl font-bold">
          {t("next")}
        </h2>
        <div className="mt-3 mb-5 space-y-3">
          <p>{t("thanks")}</p>
          <p>
            {t.rich("sting", {
              exercise: getExercise(KIND).title,
              link: (chunks) => (
                <Link href={exercisePath(KIND) as Route} className="link">
                  {chunks}
                </Link>
              ),
            })}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <LinkButton href="/growth">{t("toGrowth")}</LinkButton>
          <ConfirmDialog
            trigger={t("delete")}
            title={t("deleteTitle")}
            body={t("deleteBody")}
            confirm={t("deleteConfirm")}
            cancel={t("deleteCancel")}
            onConfirm={onDelete}
          />
        </div>
      </section>

      <Notice id="limits" title={t("limits")}>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>{t("limitSelf")}</li>
          <li>{t("limitSmall")}</li>
          <li>{t("limitChosen")}</li>
          <li>{t("limitRight")}</li>
          <li>{t("limitRange")}</li>
          <li>{t("limitWording")}</li>
        </ul>
      </Notice>

      <Disclosure summary={t("studies")}>
        <FindingList findings={getRoundFindings()} citations={citations} />
      </Disclosure>
    </div>
  );
}
