"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { buildPrompts, paginate } from "@/lib/instruments/order";
import type { InstrumentFile } from "@/lib/instruments/schema";
import { answerPrompt } from "@/lib/session/questionnaire";
import type { Draft } from "@/lib/store/schema";
import { Rating } from "./rating";
import { useActiveTime } from "./use-active-time";

const PAGE_SIZE = 6;

export function Questions({
  instrument,
  draft,
  finishLabel,
  footer,
  onChange,
  onFinish,
}: {
  instrument: InstrumentFile;
  draft: Draft;
  /** What the last button says and what stands below it, when answers aren't kept as a draft. */
  finishLabel?: string;
  footer?: ReactNode;
  onChange: (draft: Draft) => void;
  onFinish: (draft: Draft) => void;
}) {
  const t = useTranslations("Runner");
  const takeTime = useActiveTime();
  const heading = useRef<HTMLHeadingElement>(null);
  const summary = useRef<HTMLDivElement>(null);
  const [showMissing, setShowMissing] = useState(false);

  const pages = useMemo(
    () => paginate(buildPrompts(instrument, draft.seed), PAGE_SIZE),
    [instrument, draft.seed],
  );
  const total = pages.flat().length;
  const page = Math.min(draft.page, pages.length - 1);
  const prompts = pages[page] ?? [];
  const firstNumber = page * PAGE_SIZE + 1;
  const isLast = page === pages.length - 1;
  const missing = prompts.filter((prompt) => draft.answers[prompt.id] === undefined);
  const answered = pages.flat().filter((prompt) => draft.answers[prompt.id] !== undefined).length;

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [page]);

  useEffect(() => {
    if (showMissing) summary.current?.focus();
  }, [showMissing]);

  const withTime = (next: Draft): Draft => ({ ...next, activeMs: next.activeMs + takeTime() });

  const goTo = (next: Draft, target: number) => {
    setShowMissing(false);
    if (target >= pages.length) onFinish(withTime(next));
    else onChange(withTime({ ...next, page: target }));
  };

  const onNext = () => {
    if (missing.length > 0) {
      setShowMissing(true);
      summary.current?.focus();
      return;
    }
    goTo(draft, page + 1);
  };

  const skipMissing = () => {
    const skipped = missing.reduce((next, prompt) => answerPrompt(next, prompt.id, null), draft);
    goTo(skipped, page + 1);
  };

  return (
    <div>
      <div className="mb-6">
        <div className="mb-3 flex items-baseline justify-between gap-4 text-muted">
          <p>{instrument.name}</p>
          <p className="shrink-0">{t("progress", { page: page + 1, pages: pages.length })}</p>
        </div>
        <progress
          className="block h-2 w-full appearance-none overflow-hidden rounded-full border border-control bg-sunken [&::-moz-progress-bar]:bg-brand [&::-webkit-progress-bar]:bg-sunken [&::-webkit-progress-value]:bg-brand [&::-webkit-progress-value]:transition-[inline-size]"
          max={total}
          value={answered}
          aria-label={t("progressLabel")}
        />
      </div>

      <h1 ref={heading} tabIndex={-1} className="mb-6 text-2xl font-bold">
        {t("heading", {
          from: firstNumber,
          to: firstNumber + prompts.length - 1,
          total,
        })}
      </h1>

      <div className="space-y-4">
        {prompts.map((prompt, index) => (
          <Rating
            key={prompt.id}
            id={prompt.id}
            number={firstNumber + index}
            text={prompt.text}
            scale={instrument.responseScale}
            value={draft.answers[prompt.id]}
            missing={showMissing && draft.answers[prompt.id] === undefined}
            onAnswer={(answer) => onChange(withTime(answerPrompt(draft, prompt.id, answer)))}
          />
        ))}
      </div>

      {showMissing && missing.length > 0 ? (
        <div
          ref={summary}
          tabIndex={-1}
          role="alert"
          className="mt-6 rounded-card border-2 border-danger bg-surface p-5"
        >
          <h2 className="text-lg font-bold">{t("missingTitle", { count: missing.length })}</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {missing.map((prompt) => (
              <li key={prompt.id}>
                <a
                  className="link"
                  href={`#${prompt.id}-${instrument.responseScale.min}`}
                  onClick={(event) => {
                    event.preventDefault();
                    const first = document.getElementById(
                      `${prompt.id}-${instrument.responseScale.min}`,
                    );
                    first?.closest("fieldset")?.scrollIntoView({ block: "center" });
                    first?.focus({ preventScroll: true });
                  }}
                >
                  {t("missingLink", { number: firstNumber + prompts.indexOf(prompt) })}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-3 mb-4 text-muted">{t("missingBody")}</p>
          <Button variant="secondary" onClick={skipMissing}>
            {t("skip")}
          </Button>
        </div>
      ) : null}

      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        {page > 0 ? (
          <Button variant="secondary" onClick={() => goTo(draft, page - 1)}>
            <ArrowLeft aria-hidden="true" />
            {t("back")}
          </Button>
        ) : (
          <span />
        )}
        <Button onClick={onNext}>
          {isLast ? (finishLabel ?? t("finish")) : t("next")}
          {isLast ? null : <ArrowRight aria-hidden="true" />}
        </Button>
      </div>

      <p className="mt-8 text-muted">
        {footer ??
          t.rich("saved", {
            link: (chunks) => (
              <Link href="/assess" className="link">
                {chunks}
              </Link>
            ),
          })}
      </p>
    </div>
  );
}
