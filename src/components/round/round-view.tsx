"use client";

import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { ConsentGate } from "@/components/consent/consent-gate";
import { Disclosure } from "@/components/ui/disclosure";
import { Notice } from "@/components/ui/notice";
import { LoadingBlock } from "@/components/ui/page";
import { useLocalDate } from "@/i18n/use-local-date";
import type { Citations, InstrumentSummary } from "@/lib/instruments/registry";
import { eraseRound } from "@/lib/round/api";
import { compareRound, ownResult } from "@/lib/round/compare";
import { MIN_ANSWERS, OBSERVED } from "@/lib/round/rules";
import {
  addRound,
  closedRounds,
  dropRound,
  forgetServer,
  onServer,
  openRound,
  type ClosedRound,
} from "@/lib/round/state";
import { useMirror } from "@/lib/store/use-mirror";
import { ComparisonList } from "./comparison-list";
import { OpenRound } from "./open-round";
import { RoundResult } from "./round-result";
import { StartRound } from "./start-round";

/** What just happened, so the page can say so and move the focus there. */
type Step = "started" | "closed" | "round-deleted" | "result-deleted" | "ended" | null;

export function RoundView({
  available,
  instruments,
  citations,
}: {
  /** Whether people can start a round on this site. */
  available: boolean;
  instruments: InstrumentSummary[];
  citations: Citations;
}) {
  const t = useTranslations("Round");
  const common = useTranslations("Common");
  const localDate = useLocalDate();
  const mirror = useMirror();
  const news = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<Step>(null);
  const onEnded = useCallback(() => setStep("ended"), []);
  const onClosed = useCallback(() => setStep("closed"), []);

  useEffect(() => news.current?.focus(), [step]);

  // Once the averages are saved here, nothing has to stay on the server.
  const { store, snapshot } = mirror;
  useEffect(() => {
    if (!store || !snapshot || snapshot.saveFailed) return;
    for (const { id, ownerKey, closed } of onServer(snapshot.state)) {
      if (!closed) continue;
      void eraseRound(ownerKey).then((reply) => {
        if (reply.ok) store.update(forgetServer(id));
      });
    }
  }, [store, snapshot]);

  if (!mirror.ready) return <LoadingBlock label={common("loading")} />;
  const { mode } = mirror;
  const { state, persistence } = mirror.snapshot;
  const instrument = instruments.find((entry) => entry.id === OBSERVED[mode]);
  if (!instrument) return null;

  const demo = mode === "demo";
  const open = demo ? null : openRound(state);
  const [latest, ...earlier] = closedRounds(state);
  const rowsFor = (round: ClosedRound) =>
    compareRound(
      instrument,
      round.closed.averages,
      ownResult(state.results, instrument.id, round.closed.at),
    );

  return (
    <div className="space-y-12">
      {step === "round-deleted" || step === "result-deleted" ? (
        <Notice ref={news} tabIndex={-1} tone="plain">
          <p>{t(step === "round-deleted" ? "deleted.round" : "deleted.result")}</p>
        </Notice>
      ) : null}
      {step === "ended" ? (
        <Notice ref={news} tabIndex={-1} title={t("ended.title")}>
          <p>{t("ended.body")}</p>
        </Notice>
      ) : null}
      {demo ? (
        <Notice title={t("demo.title")}>
          <p>
            {t("demo.body")} {latest ? t("demo.madeUp") : null}
          </p>
        </Notice>
      ) : null}

      {open ? (
        <OpenRound
          key={open.id}
          round={open}
          store={mirror.store}
          statements={instrument.itemCount}
          minutes={instrument.minutes}
          tabOnly={persistence === "tab"}
          takeFocus={step === "started"}
          onEnded={onEnded}
          onClosed={onClosed}
          onDeleted={() => setStep("round-deleted")}
        />
      ) : null}

      {latest ? (
        <RoundResult
          key={latest.id}
          round={latest}
          rows={rowsFor(latest)}
          citations={citations}
          takeFocus={step === "closed"}
          onDelete={() => {
            mirror.store.update(dropRound(latest.id));
            setStep("result-deleted");
          }}
        />
      ) : null}

      {earlier.length > 0 ? (
        <section aria-labelledby="earlier">
          <h2 id="earlier" className="mb-2 text-2xl font-bold">
            {t("result.earlierTitle")}
          </h2>
          {earlier.map((round) => (
            <Disclosure
              key={round.id}
              summary={t("result.earlier", { date: localDate(round.closed.at) })}
            >
              <ComparisonList rows={rowsFor(round)} />
            </Disclosure>
          ))}
        </section>
      ) : null}

      {open || latest ? null : (
        <section aria-labelledby="how">
          <h2 id="how" className="mb-3 text-2xl font-bold">
            {t("how.title")}
          </h2>
          <ol className="list-decimal space-y-2 pl-6 text-lg">
            <li>{t("how.own", { count: instrument.itemCount })}</li>
            <li>{t("how.send", { minutes: instrument.minutes })}</li>
            <li>{t("how.close", { min: MIN_ANSWERS, scales: instrument.subscales.length })}</li>
          </ol>
        </section>
      )}

      {open || demo ? null : available ? (
        <ConsentGate next="/360">
          <StartRound
            again={Boolean(latest)}
            own={ownResult(state.results, instrument.id, new Date().toISOString())}
            tabOnly={persistence === "tab"}
            onStart={(round) => {
              mirror.store.update(addRound(round));
              setStep("started");
            }}
          />
        </ConsentGate>
      ) : (
        <Notice title={t("off.title")}>
          <p>{t("off.body")}</p>
        </Notice>
      )}
    </div>
  );
}
