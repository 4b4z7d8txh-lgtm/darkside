"use client";

import { Copy, Link2, RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { TextArea } from "@/components/ui/field";
import { useLocalDate } from "@/i18n/use-local-date";
import { cn } from "@/lib/cn";
import { askRound, endRound, eraseRound, type Problem } from "@/lib/round/api";
import { MAX_ANSWERS, MIN_ANSWERS } from "@/lib/round/rules";
import { dropEnded, dropRound, saveAverages, setAnswered } from "@/lib/round/state";
import type { BrowserStore } from "@/lib/store/browser-store";
import type { Round } from "@/lib/store/schema";
import { TabOnly } from "./tab-only";
import { useCopy } from "./use-copy";
import { useProblem } from "./use-problem";

export function OpenRound({
  round,
  store,
  statements,
  minutes,
  tabOnly,
  takeFocus,
  onEnded,
  onClosed,
  onDeleted,
}: {
  round: Round;
  store: BrowserStore;
  statements: number;
  minutes: number;
  /** Whether this browser forgets everything when the tab closes. */
  tabOnly: boolean;
  /** Set right after the round was started, so nobody has to look for the link. */
  takeFocus: boolean;
  onEnded: () => void;
  onClosed: () => void;
  onDeleted: () => void;
}) {
  const t = useTranslations("Round.open");
  const localDate = useLocalDate();
  const problemText = useProblem();
  const { copy, outcome } = useCopy();
  const messageId = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  const { id, ownerKey } = round;

  useEffect(() => {
    if (takeFocus) heading.current?.focus();
  }, [takeFocus]);

  const failed = useCallback(
    (reply: Problem) => {
      if (reply === "ended") {
        store.update(dropEnded(id));
        onEnded();
      } else setProblem(reply);
    },
    [id, store, onEnded],
  );

  const refresh = useCallback(async () => {
    if (!ownerKey) return;
    setBusy(true);
    const reply = await askRound(ownerKey);
    setBusy(false);
    if (!reply.ok) return failed(reply.problem);
    setProblem(null);
    const { answered, averages } = reply.data;
    // Closed already, but the averages never arrived here. Take them now.
    if (averages) {
      store.update(saveAverages(id, { answered, averages }, new Date()));
      onClosed();
    } else store.update(setAnswered(id, answered));
  }, [id, ownerKey, store, failed, onClosed]);

  // Ask when the page opens and whenever someone comes back to it.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    onVisible();
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [refresh]);

  const close = async () => {
    if (!ownerKey) return;
    setBusy(true);
    const reply = await endRound(ownerKey);
    setBusy(false);
    if (!reply.ok) return failed(reply.problem);
    store.update(saveAverages(id, reply.data, new Date()));
    onClosed();
  };

  const erase = async () => {
    if (!ownerKey) return;
    setBusy(true);
    const reply = await eraseRound(ownerKey);
    setBusy(false);
    if (!reply.ok) return setProblem(reply.problem);
    store.update(dropRound(id));
    onDeleted();
  };

  const link = `${window.location.origin}/rate#${round.linkKey}`;
  const message = `${t("message", { count: statements, minutes })}\n\n${link}`;
  const enough = round.answered >= MIN_ANSWERS;

  return (
    <Card>
      <h2 ref={heading} tabIndex={-1} className="text-2xl font-bold">
        {t("title")}
      </h2>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <ul aria-hidden="true" className="flex gap-1.5">
          {Array.from({ length: MAX_ANSWERS }, (_, i) => (
            <li
              key={i}
              className={cn(
                "size-4 rounded-full border-2 forced-color-adjust-none",
                i < round.answered ? "border-brand bg-brand" : "border-control",
              )}
            />
          ))}
        </ul>
        <p role="status" className="font-semibold">
          {t("answered", { answered: round.answered })}{" "}
          {t("room", { left: MAX_ANSWERS - round.answered })}
        </p>
      </div>
      <div className="mt-3 mb-4 space-y-2 text-muted">
        <p>{t("until", { date: localDate(`${round.lastDay}T12:00:00Z`) })}</p>
        {tabOnly ? null : <p>{t("clears")}</p>}
      </div>
      <Button variant="secondary" disabled={busy} onClick={() => void refresh()}>
        <RefreshCw aria-hidden="true" className={busy ? "motion-safe:animate-spin" : undefined} />
        {busy ? t("checking") : t("check")}
      </Button>
      <p role="alert" className="font-semibold text-danger not-empty:mt-3">
        {problem ? problemText(problem) : null}
      </p>
      {tabOnly ? <TabOnly /> : null}

      <div className="mt-6 border-t border-line pt-5">
        <label htmlFor={messageId} className="mb-2 block font-semibold">
          {t("messageLabel")}
        </label>
        <TextArea id={messageId} readOnly rows={6} value={message} className="wrap-anywhere" />
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Button onClick={() => void copy(message)}>
            <Copy aria-hidden="true" />
            {t("copyMessage")}
          </Button>
          <Button variant="secondary" onClick={() => void copy(link)}>
            <Link2 aria-hidden="true" />
            {t("copyLink")}
          </Button>
        </div>
        <p role="status" className="not-empty:mt-3">
          {outcome === "copied" ? t("copied") : outcome === "failed" ? t("copyFailed") : null}
        </p>
      </div>

      <div className="mt-6 border-t border-line pt-5">
        {enough ? null : <p className="mb-4">{t("wait", { min: MIN_ANSWERS })}</p>}
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          {enough ? (
            <ConfirmDialog
              trigger={t("close")}
              triggerVariant="primary"
              title={t("closeTitle")}
              body={t("closeBody")}
              confirm={t("closeConfirm")}
              confirmVariant="primary"
              cancel={t("closeCancel")}
              onConfirm={() => void close()}
            />
          ) : null}
          <ConfirmDialog
            trigger={t("delete")}
            title={t("deleteTitle")}
            body={t("deleteBody")}
            confirm={t("deleteConfirm")}
            cancel={t("deleteCancel")}
            onConfirm={() => void erase()}
          />
        </div>
      </div>
    </Card>
  );
}
