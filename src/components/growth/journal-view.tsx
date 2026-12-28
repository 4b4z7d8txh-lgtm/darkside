"use client";

import { useTranslations } from "next-intl";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { FindingList } from "@/components/results/findings";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Disclosure } from "@/components/ui/disclosure";
import { Select } from "@/components/ui/field";
import { getModule } from "@/content";
import { journalFinding } from "@/content/en-GB/growth";
import { useLocalDate } from "@/i18n/use-local-date";
import { addEntry, deleteEntry, editEntry } from "@/lib/growth/actions";
import { MODULE_IDS } from "@/lib/growth/modules";
import { newestFirst } from "@/lib/growth/progress";
import type { Citations } from "@/lib/instruments/registry";
import { randomId } from "@/lib/random";
import type { Entry } from "@/lib/store/schema";
import { useMirror } from "@/lib/store/use-mirror";
import { useWriting } from "./use-writing";
import { WritingField } from "./writing-field";

/** Every question has its own draft, so switching between questions never mixes them up. */
const DRAFT = "journal-";
const FREE = "free";

const PROMPTS = MODULE_IDS.flatMap((id) => getModule(id).prompts);

export function JournalView({ prompt, citations }: { prompt?: string; citations: Citations }) {
  const t = useTranslations("Growth.journal");
  const mirror = useMirror();
  const listHeading = useRef<HTMLHeadingElement>(null);
  if (!mirror.ready) return null;
  const entries = newestFirst(mirror.snapshot.state.growth.entries, (entry) => entry.createdAt);

  return (
    <div className="space-y-12">
      <NewEntry asked={prompt} />
      <section aria-labelledby="entries">
        <h2 id="entries" ref={listHeading} tabIndex={-1} className="mb-4 text-2xl font-bold">
          {t("entries")}
        </h2>
        {entries.length === 0 ? (
          <p className="text-muted">{t("none")}</p>
        ) : (
          <ul className="space-y-4">
            {entries.map((entry) => (
              <li key={entry.id}>
                <EntryCard entry={entry} onDeleted={() => listHeading.current?.focus()} />
              </li>
            ))}
          </ul>
        )}
      </section>
      <Disclosure summary={t("research")}>
        <FindingList findings={[journalFinding]} citations={citations} />
      </Disclosure>
    </div>
  );
}

function NewEntry({ asked }: { asked?: string }) {
  const t = useTranslations("Growth.journal");
  const { snapshot } = useMirror();
  const openDraft = Object.keys(snapshot?.state.growth.unsaved ?? {})
    .find((form) => form.startsWith(DRAFT))
    ?.slice(DRAFT.length);
  const [chosen, setChosen] = useState<string | undefined>(asked);
  const question = chosen ?? openDraft ?? FREE;
  const form = DRAFT + question;
  const { mirror, fields, type } = useWriting(form);
  const [message, setMessage] = useState<"empty" | "saved" | null>(null);
  const textArea = useRef<HTMLTextAreaElement>(null);
  const selectId = useId();
  const prompt = PROMPTS.find((entry) => entry.id === question)?.text;
  const text = fields.text ?? "";

  const save = () => {
    if (text.trim() === "") {
      setMessage("empty");
      textArea.current?.focus();
      return;
    }
    const stamp = { id: randomId(), at: new Date().toISOString() };
    mirror.store?.update(addEntry(prompt ?? t("free"), text, stamp, form));
    setChosen(FREE);
    setMessage("saved");
  };

  return (
    <section aria-labelledby="new">
      <Card>
        <h2 id="new" className="mb-4 text-2xl font-bold">
          {t("new")}
        </h2>
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            save();
          }}
          className="space-y-5"
        >
          <div>
            <label htmlFor={selectId} className="mb-1.5 block font-semibold">
              {t("prompt")}
            </label>
            <Select
              id={selectId}
              value={question}
              onChange={(event) => {
                setChosen(event.target.value);
                setMessage(null);
              }}
            >
              <option value={FREE}>{t("noPrompt")}</option>
              {MODULE_IDS.map((id) => (
                <optgroup key={id} label={getModule(id).title}>
                  {getModule(id).prompts.map((entry) => (
                    <option key={entry.id} value={entry.id}>
                      {entry.text}
                    </option>
                  ))}
                </optgroup>
              ))}
            </Select>
          </div>
          <WritingField
            ref={textArea}
            label={prompt ?? t("text")}
            rows={6}
            value={text}
            error={message === "empty" && t("empty")}
            onChange={(value) => {
              setChosen(question);
              setMessage(null);
              type("text", value);
            }}
          />
          <p className="text-muted">
            {t.rich("stop", {
              link: (chunks) => (
                <Link href="/support" className="link">
                  {chunks}
                </Link>
              ),
            })}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Button type="submit">{t("save")}</Button>
            <p role="status" className="font-semibold">
              {message === "saved" ? t("saved") : null}
            </p>
          </div>
        </form>
      </Card>
    </section>
  );
}

function EntryCard({ entry, onDeleted }: { entry: Entry; onDeleted: () => void }) {
  const t = useTranslations("Growth.journal");
  const localDate = useLocalDate();
  const mirror = useMirror();
  const [edited, setEdited] = useState<string[] | null>(null);
  const [empty, setEmpty] = useState(false);
  const firstField = useRef<HTMLTextAreaElement>(null);
  const editButton = useRef<HTMLButtonElement>(null);
  const editing = edited !== null;
  const wasEditing = useRef(false);

  // Into the text when editing starts, back to the button when it ends.
  useEffect(() => {
    if (editing) firstField.current?.focus();
    else if (wasEditing.current) editButton.current?.focus();
    wasEditing.current = editing;
  }, [editing]);

  const save = () => {
    if (!edited) return;
    if (edited.every((text) => text.trim() === "")) {
      setEmpty(true);
      firstField.current?.focus();
      return;
    }
    const parts = entry.parts.map((part, i) => ({ ...part, text: edited[i] ?? part.text }));
    mirror.store?.update(editEntry(entry.id, parts, new Date().toISOString()));
    setEmpty(false);
    setEdited(null);
  };

  return (
    <Card>
      <h3 className="text-lg font-bold">{entry.title}</h3>
      <p className="mb-4 text-muted">
        {localDate(entry.createdAt)}
        {entry.editedAt ? `. ${t("edited", { date: localDate(entry.editedAt) })}.` : null}
      </p>
      {edited ? (
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            save();
          }}
          className="space-y-4"
        >
          {entry.parts.map((part, i) => (
            <WritingField
              key={i}
              ref={i === 0 ? firstField : undefined}
              label={part.label || t("text")}
              rows={4}
              value={edited[i] ?? ""}
              error={i === 0 && empty && t("empty")}
              onChange={(text) => {
                setEmpty(false);
                setEdited(edited.map((old, j) => (i === j ? text : old)));
              }}
            />
          ))}
          <div className="flex flex-wrap gap-3">
            <Button type="submit">{t("saveEdit")}</Button>
            <Button variant="secondary" onClick={() => setEdited(null)}>
              {t("cancel")}
            </Button>
          </div>
        </form>
      ) : (
        <>
          <div className="prose-measure space-y-4">
            {entry.parts.map((part, i) => (
              <div key={i}>
                {part.label ? <h4 className="font-semibold">{part.label}</h4> : null}
                <p className="wrap-anywhere whitespace-pre-wrap">{part.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button
              ref={editButton}
              variant="secondary"
              aria-label={t("editLabel", { title: entry.title })}
              onClick={() => setEdited(entry.parts.map((part) => part.text))}
            >
              {t("edit")}
            </Button>
            <ConfirmDialog
              trigger={t("delete")}
              triggerLabel={t("deleteLabel", { title: entry.title })}
              triggerVariant="quiet"
              title={t("deleteTitle")}
              body={t("deleteBody")}
              confirm={t("deleteConfirm")}
              cancel={t("deleteCancel")}
              onConfirm={() => {
                mirror.store?.update(deleteEntry(entry.id));
                onDeleted();
              }}
            />
          </div>
        </>
      )}
    </Card>
  );
}
