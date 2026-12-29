"use client";

import { Download, Trash2, Upload } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Choice } from "@/components/ui/field";
import { LoadingBlock } from "@/components/ui/page";
import { useLocalDate } from "@/i18n/use-local-date";
import { downloadText } from "@/lib/download";
import { eraseRound } from "@/lib/round/api";
import { onServer, openRound } from "@/lib/round/state";
import { countSaved, type StoreState } from "@/lib/store/schema";
import {
  loadFile,
  MAX_FILE_BYTES,
  readFile,
  toFile,
  type FileProblem,
  type SavedFile,
} from "@/lib/store/transfer";
import { deleteEverything, useMirror } from "@/lib/store/use-mirror";

type Message =
  | { kind: "downloaded"; name: string }
  | { kind: "loaded" }
  | { kind: "deleting" }
  | { kind: "deleted" }
  /** A 360° round is still on the server, and the only key to it is here. */
  | { kind: "server-left"; lastDay: string }
  | { kind: "problem"; problem: FileProblem };

function useSavedList() {
  const t = useTranslations("Privacy.yours.count");
  const format = useFormatter();
  return (state: StoreState) =>
    format.list(countSaved(state).map(([kind, count]) => t(kind, { count })));
}

export function YourData() {
  const t = useTranslations("Privacy.yours");
  const common = useTranslations("Common");
  const localDate = useLocalDate();
  const list = useSavedList();
  const mirror = useMirror();
  const input = useRef<HTMLInputElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [message, setMessage] = useState<Message | null>(null);
  const [waiting, setWaiting] = useState<SavedFile | null>(null);

  // Say what happened, wherever the button was. Some of the buttons are gone afterwards.
  useEffect(() => {
    if (message || waiting) panel.current?.focus();
  }, [message, waiting]);

  if (!mirror.ready) return <LoadingBlock label={common("loading")} />;
  const { mode, snapshot, store } = mirror;
  const { state, persistence, damaged } = snapshot;
  const demo = mode === "demo";
  const saved = countSaved(state).length > 0;
  const rounds = openRound(state) !== null;
  const anyTrace = saved || Boolean(state.consent || state.settings.region || damaged);

  const load = (file: SavedFile) => {
    store.update(loadFile(file));
    setWaiting(null);
    setMessage({ kind: "loaded" });
  };

  const removeHere = () => {
    deleteEverything(mode);
    setMessage({ kind: "deleted" });
  };

  /** The server first. Without the key kept here, nobody could delete a round there. */
  const removeEverything = async () => {
    setWaiting(null);
    const rounds = onServer(store.getSnapshot().state);
    if (rounds.length > 0) {
      setMessage({ kind: "deleting" });
      const replies = await Promise.all(rounds.map((round) => eraseRound(round.ownerKey)));
      if (replies.some((reply) => !reply.ok)) {
        const lastDay = rounds.map((round) => round.lastDay).sort().at(-1)!;
        return setMessage({ kind: "server-left", lastDay });
      }
    }
    removeHere();
  };

  const choose = async (file: File | undefined) => {
    if (!file) return;
    setMessage(null);
    setWaiting(null);
    if (file.size > MAX_FILE_BYTES) return setMessage({ kind: "problem", problem: "too-big" });
    const result = readFile(await file.text(), mode);
    if (!result.ok) setMessage({ kind: "problem", problem: result.problem });
    else if (saved) setWaiting(result.file);
    else load(result.file);
  };

  return (
    <Card>
      <h2 id="yours" className="text-2xl font-bold">
        {t("title")}
      </h2>
      <p className="mt-2">{saved ? t("holds", { items: list(state) }) : t("nothing")}</p>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        {saved ? (
          <Button
            onClick={() => {
              const { name, text } = toFile(state, mode, new Date());
              downloadText(name, "application/json", text);
              setWaiting(null);
              setMessage({ kind: "downloaded", name });
            }}
          >
            <Download aria-hidden="true" />
            {t("download")}
          </Button>
        ) : null}
        <Button variant="secondary" onClick={() => input.current?.click()}>
          <Upload aria-hidden="true" />
          {t("load")}
        </Button>
        <input
          ref={input}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(event) => {
            void choose(event.target.files?.[0]);
            // Choosing the same file twice should work twice.
            event.target.value = "";
          }}
        />
        {anyTrace ? (
          <ConfirmDialog
            trigger={
              <>
                <Trash2 aria-hidden="true" />
                {demo ? t("demo.delete") : t("delete")}
              </>
            }
            title={demo ? t("demo.title") : t("deleteTitle")}
            body={
              demo
                ? t("demo.body")
                : [t("deleteBody"), rounds ? t("deleteRound") : ""].join(" ").trim()
            }
            confirm={demo ? t("demo.delete") : t("deleteConfirm")}
            cancel={t("deleteCancel")}
            onConfirm={() => void removeEverything()}
          />
        ) : null}
      </div>

      {message || waiting ? (
        <div ref={panel} tabIndex={-1} className="mt-5 rounded-control border border-line p-4">
          {message?.kind === "problem" ? <p>{t(`problem.${message.problem}`)}</p> : null}
          {message?.kind === "downloaded" ? <p>{t("downloaded", { name: message.name })}</p> : null}
          {message?.kind === "loaded" ? <p>{t("loaded")}</p> : null}
          {message?.kind === "deleting" ? <p>{t("deleting")}</p> : null}
          {message?.kind === "deleted" ? <p>{demo ? t("demo.done") : t("deleted")}</p> : null}
          {message?.kind === "server-left" ? (
            <>
              <p>{t("serverLeft", { date: localDate(`${message.lastDay}T12:00:00Z`) })}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Button onClick={() => void removeEverything()}>{t("tryAgain")}</Button>
                <Button variant="danger" onClick={removeHere}>
                  {t("deleteLocal")}
                </Button>
              </div>
            </>
          ) : null}
          {waiting ? (
            <>
              <p>
                {t("replace", {
                  date: localDate(waiting.exportedAt),
                  items: countSaved(waiting.data).length ? list(waiting.data) : t("count.none"),
                })}{" "}
                {openRound(state) ? t("replaceRound") : null}
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Button variant="danger" onClick={() => load(waiting)}>
                  {t("replaceConfirm")}
                </Button>
                <Button variant="secondary" onClick={() => setWaiting(null)}>
                  {t("replaceCancel")}
                </Button>
              </div>
            </>
          ) : null}
        </div>
      ) : null}

      {state.consent && !demo ? (
        <fieldset className="mt-8 border-t border-line pt-6">
          <legend className="float-left mb-3 w-full text-xl font-bold">{t("keep.title")}</legend>
          <div className="clear-both grid grid-cols-1 gap-3 sm:grid-cols-2">
            {(["device", "tab"] as const).map((option) => (
              <Choice
                key={option}
                type="radio"
                name="persistence"
                value={option}
                label={t(`keep.${option}.label`)}
                hint={t(`keep.${option}.hint`)}
                checked={persistence === option}
                onChange={() => store.setPersistence(option)}
              />
            ))}
          </div>
          {persistence === "device" ? <p className="mt-4">{t("keep.clears")}</p> : null}
          <p className="mt-4 text-muted">
            {t("agreed", { date: localDate(state.consent.acceptedAt) })}
          </p>
        </fieldset>
      ) : null}
    </Card>
  );
}
