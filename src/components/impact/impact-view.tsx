"use client";

import { ArrowRight } from "lucide-react";
import type { Route } from "next";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { BandKey } from "@/components/results/band-key";
import { FindingList } from "@/components/results/findings";
import { LimitsNotice, LimitsSummary } from "@/components/results/limits";
import { RoundLink } from "@/components/round/round-link";
import { LinkButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { getConstruct, getExercise, getPattern } from "@/content";
import { exercisePath, PATTERN_EXERCISE } from "@/lib/growth/modules";
import {
  CORE,
  latestScores,
  PATTERN_SCALES,
  PATTERNS,
  strengths,
  suggestNext,
  type LatestScore,
  type Pattern,
} from "@/lib/impact/patterns";
import type { Citations, InstrumentSummary } from "@/lib/instruments/registry";
import { useMirror } from "@/lib/store/use-mirror";
import { ScoreRow } from "./score-row";

/** Null until the browser has read the saved results. */
type Scores = Map<string, LatestScore> | null;

export function ImpactView({
  instruments,
  citations,
  rounds,
}: {
  instruments: InstrumentSummary[];
  citations: Citations;
  /** Whether people can start a 360° round on this site. */
  rounds: boolean;
}) {
  const t = useTranslations("Impact");
  const mirror = useMirror();
  const scores: Scores = mirror.ready
    ? latestScores(mirror.snapshot.state.results, instruments)
    : null;
  const available = instruments.filter(
    (instrument) =>
      instrument.mode === mirror.mode &&
      (instrument.mode === "demo" || instrument.blockReasons.length === 0),
  );
  const suggestions = scores ? suggestNext(scores, available) : [];
  const hasScores = scores !== null && scores.size > 0;
  const core = scores?.get(CORE.construct);
  const helpful = scores ? strengths(scores) : [];

  return (
    <>
      <div className="prose-measure space-y-3">
        {hasScores ? <LimitsSummary /> : null}
        <p>
          {t.rich("grouping", {
            link: (chunks) => (
              <Link href="/methods#ours" className="link">
                {chunks}
              </Link>
            ),
          })}
        </p>
      </div>

      {scores && !hasScores ? <Suggestions instruments={suggestions} empty /> : null}

      <nav aria-labelledby="contents" className="mt-8">
        <h2 id="contents" className="text-lg font-bold">
          {t("contents")}
        </h2>
        <ul className="flex flex-wrap gap-x-6">
          {PATTERNS.map((pattern) => (
            <li key={pattern}>
              <a href={`#${pattern}`} className="link inline-flex min-h-11 items-center">
                {getPattern(pattern).title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {hasScores ? (
        <div className="mt-6">
          <BandKey />
        </div>
      ) : null}

      <section
        aria-labelledby="shared"
        className="mt-6 grid grid-cols-1 gap-6 border-t border-line pt-8 lg:grid-cols-[3fr_2fr] lg:gap-10"
      >
        <div>
          <h2 id="shared" className="text-2xl font-bold">
            {t("core.title")}
          </h2>
          <p className="prose-measure mt-2">{t("core.body")}</p>
        </div>
        {core ? (
          <Card className="self-start">
            <h3 className="mb-3 text-lg font-bold">{t("scores")}</h3>
            <ScoreRow score={core} end={CORE.end} />
          </Card>
        ) : null}
      </section>

      {PATTERNS.map((pattern) => (
        <PatternSection
          key={pattern}
          pattern={pattern}
          scores={scores}
          available={available}
          citations={citations}
        />
      ))}

      {helpful.length > 0 ? (
        <section aria-labelledby="helps" className="mt-12 border-t border-line pt-8">
          <h2 id="helps" className="text-2xl font-bold">
            {t("strengths.title")}
          </h2>
          <p className="prose-measure mt-2">{t("strengths.body")}</p>
          <ul className="mt-4 grid grid-cols-1 gap-x-10 gap-y-4 sm:grid-cols-2">
            {helpful.map(({ scale, result }) => (
              <li key={scale.construct} className="border-l-4 border-brand pl-4">
                <Link href={`/results/${result.id}` as Route} className="link font-semibold">
                  {getConstruct(scale.construct).title}
                </Link>
                <p>{getConstruct(scale.construct).summary}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {hasScores && suggestions.length > 0 ? <Suggestions instruments={suggestions} /> : null}

      {rounds || mirror.mode === "demo" ? (
        <div className="mt-12">
          <RoundLink />
        </div>
      ) : null}

      <Notice tone="brand" title={t("support.title")} className="mt-12">
        <p>{t("support.body")}</p>
        <LinkButton href="/support" variant="secondary" className="mt-4">
          {t("support.action")}
        </LinkButton>
      </Notice>

      {hasScores ? (
        <div className="mt-6">
          <LimitsNotice />
        </div>
      ) : null}
    </>
  );
}

function PatternSection({
  pattern,
  scores,
  available,
  citations,
}: {
  pattern: Pattern;
  scores: Scores;
  /** Questionnaires the person can take right now. */
  available: InstrumentSummary[];
  citations: Citations;
}) {
  const t = useTranslations("Impact");
  const text = getPattern(pattern);
  const scales = PATTERN_SCALES[pattern];
  const measured = scales.flatMap((scale) => {
    const score = scores?.get(scale.construct);
    return score ? [{ score, end: scale.end }] : [];
  });
  const fillGap = scores
    ? suggestNext(
        scores,
        available,
        scales.map((scale) => scale.construct),
      )
    : [];
  const showScores = scores !== null && scores.size > 0;
  const exercise = PATTERN_EXERCISE[pattern];
  // Beside the text while there are no scores to put there.
  const reflection = (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-bold">{t("questions")}</h3>
        <ul className="mt-2 list-disc space-y-1.5 pl-5">
          {text.questions.map((question) => (
            <li key={question}>{question}</li>
          ))}
        </ul>
      </div>
      <div>
        <h3 className="text-lg font-bold">{t("tryThis")}</h3>
        <Link
          href={exercisePath(exercise) as Route}
          className="link inline-flex min-h-11 items-center font-semibold"
        >
          {getExercise(exercise).title}
        </Link>
        <p>{getExercise(exercise).intro}</p>
      </div>
    </div>
  );

  return (
    <section aria-labelledby={pattern} className="mt-12 border-t border-line pt-8">
      <h2 id={pattern} className="text-2xl font-bold">
        {text.title}
      </h2>
      <p className="prose-measure mt-2 text-lg">{text.summary}</p>
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[3fr_2fr] lg:gap-10">
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-bold">{t("looksLike")}</h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              {text.looksLike.map((example) => (
                <li key={example}>{example}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="mb-2 text-lg font-bold">{t("lands")}</h3>
            <p className="mb-3">{text.lands}</p>
            <FindingList findings={text.findings} citations={citations} />
          </div>
          {showScores ? reflection : null}
        </div>
        {showScores ? (
          <Card className="self-start">
            <h3 className="mb-3 text-lg font-bold">{t("scores")}</h3>
            {measured.length > 0 ? (
              <ul className="divide-y divide-line">
                {measured.map(({ score, end }) => (
                  <li key={score.scale.construct} className="py-4 first:pt-0 last:pb-0">
                    <ScoreRow score={score} end={end} />
                  </li>
                ))}
              </ul>
            ) : (
              <p>{t("noneYet")}</p>
            )}
            {fillGap.length > 0 ? (
              <div className="mt-4">
                <p>{t("fillGap", { count: fillGap.length })}</p>
                <ul>
                  {fillGap.map((instrument) => (
                    <li key={instrument.id}>
                      <Link
                        href={`/assess/${instrument.id}` as Route}
                        className="link inline-flex min-h-11 items-center"
                      >
                        {instrument.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </Card>
        ) : (
          reflection
        )}
      </div>
    </section>
  );
}

function Suggestions({
  instruments,
  empty = false,
}: {
  instruments: InstrumentSummary[];
  empty?: boolean;
}) {
  const t = useTranslations("Impact.add");
  return (
    <section aria-labelledby="add" className={empty ? "mt-8" : "mt-12 border-t border-line pt-8"}>
      <h2 id="add" className="text-2xl font-bold">
        {empty ? t("titleEmpty") : t("titleMore")}
      </h2>
      {empty ? <p className="prose-measure mt-2">{t("bodyEmpty")}</p> : null}
      <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {instruments.map((instrument) => (
          <li key={instrument.id}>
            <Card className="group relative flex h-full items-center gap-4 transition-[transform,border-color] duration-150 hover:-translate-y-0.5 hover:border-brand">
              <div className="mr-auto">
                <Link
                  href={`/assess/${instrument.id}` as Route}
                  className="font-bold after:absolute after:inset-0 after:rounded-card"
                >
                  {instrument.name}
                </Link>
                <p className="text-muted">
                  {t("length", { count: instrument.itemCount, minutes: instrument.minutes })}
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
  );
}
