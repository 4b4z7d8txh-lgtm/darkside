"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { FindingList } from "@/components/results/findings";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Disclosure } from "@/components/ui/disclosure";
import { Choice, FieldError } from "@/components/ui/field";
import { experimentFinding } from "@/content/en-GB/growth";
import { useLocalDate } from "@/i18n/use-local-date";
import {
  addExperiment,
  deleteExperiment,
  finishExperiment,
  PLAN_FORM,
} from "@/lib/growth/actions";
import { newestFirst, openExperiments } from "@/lib/growth/progress";
import type { Citations } from "@/lib/instruments/registry";
import { randomId } from "@/lib/random";
import { COMPARISONS, type Experiment } from "@/lib/store/schema";
import { useMirror } from "@/lib/store/use-mirror";
import { useWriting } from "./use-writing";
import { WritingField } from "./writing-field";

const PLAN_FIELDS = ["situation", "action", "expectation"] as const;

export function ExperimentsView({ citations }: { citations: Citations }) {
  const t = useTranslations("Growth.experiments");
  const mirror = useMirror();
  const planHeading = useRef<HTMLHeadingElement>(null);
  if (!mirror.ready) return null;
  const { experiments } = mirror.snapshot.state.growth;
  const open = openExperiments(experiments);
  const finished = newestFirst(
    experiments.filter((experiment) => experiment.outcome),
    (experiment) => experiment.outcome?.at ?? "",
  );
  const toHeading = () => planHeading.current?.focus();

  return (
    <div className="space-y-12">
      {open.length > 0 ? (
        <section aria-labelledby="open">
          <h2 id="open" className="mb-4 text-2xl font-bold">
            {t("open")}
          </h2>
          <ul className="space-y-4">
            {open.map((experiment) => (
              <li key={experiment.id}>
                <OpenExperiment experiment={experiment} onGone={toHeading} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <PlanForm headingRef={planHeading} />

      {finished.length > 0 ? (
        <section aria-labelledby="finished">
          <h2 id="finished" className="mb-4 text-2xl font-bold">
            {t("finished")}
          </h2>
          <ul className="space-y-4">
            {finished.map((experiment) => (
              <li key={experiment.id}>
                <FinishedExperiment experiment={experiment} onGone={toHeading} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <Disclosure summary={t("research")}>
        <FindingList findings={[experimentFinding]} citations={citations} />
      </Disclosure>
    </div>
  );
}

function PlanForm({ headingRef }: { headingRef: RefObject<HTMLHeadingElement | null> }) {
  const t = useTranslations("Growth.experiments");
  const { mirror, fields, type } = useWriting(PLAN_FORM);
  const [message, setMessage] = useState<"missing" | "saved" | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const missing = (field: string) => (fields[field] ?? "").trim() === "";

  const save = () => {
    if (PLAN_FIELDS.some(missing)) {
      setMessage("missing");
      const first = PLAN_FIELDS.findIndex(missing);
      form.current?.querySelectorAll("textarea")[first]?.focus();
      return;
    }
    const plan = {
      situation: fields.situation ?? "",
      action: fields.action ?? "",
      expectation: fields.expectation ?? "",
    };
    const stamp = { id: randomId(), at: new Date().toISOString() };
    mirror.store?.update(addExperiment(plan, stamp, PLAN_FORM));
    setMessage("saved");
  };

  return (
    <section aria-labelledby="new">
      <Card>
        <h2 id="new" ref={headingRef} tabIndex={-1} className="text-2xl font-bold">
          {t("new")}
        </h2>
        <p className="mt-1 mb-5 text-muted">{t("safety")}</p>
        <form
          ref={form}
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            save();
          }}
          className="space-y-5"
        >
          {PLAN_FIELDS.map((field) => (
            <WritingField
              key={field}
              label={t(field)}
              hint={t(`${field}Hint`)}
              value={fields[field] ?? ""}
              error={message === "missing" && missing(field) && t(`missing.${field}`)}
              onChange={(text) => {
                if (message === "saved") setMessage(null);
                type(field, text);
              }}
            />
          ))}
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

function Plan({ experiment }: { experiment: Experiment }) {
  const t = useTranslations("Growth.experiments");
  return (
    <>
      <Item label={t("ifLabel")}>{experiment.situation}</Item>
      <Item label={t("thenLabel")}>{experiment.action}</Item>
      <Item label={t("expected")}>{experiment.expectation}</Item>
    </>
  );
}

function Item({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="font-semibold">{label}</dt>
      <dd className="wrap-anywhere whitespace-pre-wrap">{children}</dd>
    </div>
  );
}

function OpenExperiment({ experiment, onGone }: { experiment: Experiment; onGone: () => void }) {
  const t = useTranslations("Growth.experiments");
  const localDate = useLocalDate();
  const formName = `outcome-${experiment.id}`;
  const { mirror, fields, hasText, type, clear } = useWriting(formName);
  const [opened, setOpened] = useState(false);
  const [tried, setTried] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  // Something half written is worth showing again after a reload.
  const editing = opened || hasText;
  const compared = COMPARISONS.find((value) => value === fields.compared);
  const happened = fields.happened ?? "";

  useEffect(() => {
    if (opened) form.current?.querySelector("textarea")?.focus();
  }, [opened]);

  const save = () => {
    if (happened.trim() === "" || !compared) {
      setTried(true);
      const field = happened.trim() === "" ? "textarea" : "input";
      form.current?.querySelector<HTMLElement>(field)?.focus();
      return;
    }
    const outcome = {
      at: new Date().toISOString(),
      happened,
      compared,
      takeaway: fields.takeaway ?? "",
    };
    mirror.store?.update(finishExperiment(experiment.id, outcome, formName));
    onGone();
  };

  return (
    <Card>
      <p className="mb-3 text-muted">{t("plannedOn", { date: localDate(experiment.createdAt) })}</p>
      <dl className="prose-measure space-y-3">
        <Plan experiment={experiment} />
      </dl>
      {editing ? (
        <form
          ref={form}
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            save();
          }}
          className="mt-5 space-y-5 border-t border-line pt-5"
        >
          <WritingField
            label={t("happened")}
            rows={3}
            value={happened}
            error={tried && happened.trim() === "" && t("missing.happened")}
            onChange={(text) => type("happened", text)}
          />
          <fieldset aria-describedby={tried && !compared ? `${formName}-error` : undefined}>
            <legend className="mb-1.5 font-semibold">{t("compared")}</legend>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {COMPARISONS.map((value) => (
                <Choice
                  key={value}
                  type="radio"
                  name={formName}
                  label={t(`comparedValue.${value}`)}
                  checked={compared === value}
                  invalid={tried && !compared}
                  onChange={() => type("compared", value)}
                  className="p-3"
                />
              ))}
            </div>
            <FieldError id={`${formName}-error`}>
              {tried && !compared ? t("missing.compared") : null}
            </FieldError>
          </fieldset>
          <WritingField
            label={t("takeaway")}
            hint={t("optional")}
            value={fields.takeaway ?? ""}
            onChange={(text) => type("takeaway", text)}
          />
          <div className="flex flex-wrap gap-3">
            <Button type="submit">{t("saveOutcome")}</Button>
            <Button
              variant="secondary"
              onClick={() => {
                clear();
                setTried(false);
                setOpened(false);
              }}
            >
              {t("cancel")}
            </Button>
          </div>
        </form>
      ) : (
        <div className="mt-5 flex flex-wrap gap-3">
          <Button onClick={() => setOpened(true)}>{t("finish")}</Button>
          <DeleteExperiment id={experiment.id} onGone={onGone} />
        </div>
      )}
    </Card>
  );
}

function FinishedExperiment({
  experiment,
  onGone,
}: {
  experiment: Experiment;
  onGone: () => void;
}) {
  const t = useTranslations("Growth.experiments");
  const localDate = useLocalDate();
  const { outcome } = experiment;
  if (!outcome) return null;
  return (
    <Card>
      <p className="mb-3 text-muted">{t("finishedOn", { date: localDate(outcome.at) })}</p>
      <div className="grid grid-cols-1 gap-x-10 gap-y-3 md:grid-cols-2">
        <dl className="space-y-3">
          <Plan experiment={experiment} />
        </dl>
        <dl className="space-y-3">
          <Item label={t("happened")}>{outcome.happened}</Item>
          <Item label={t("compared")}>{t(`comparedValue.${outcome.compared}`)}</Item>
          {outcome.takeaway.trim() ? <Item label={t("takeaway")}>{outcome.takeaway}</Item> : null}
        </dl>
      </div>
      <div className="mt-4 -ml-3">
        <DeleteExperiment id={experiment.id} onGone={onGone} />
      </div>
    </Card>
  );
}

function DeleteExperiment({ id, onGone }: { id: string; onGone: () => void }) {
  const t = useTranslations("Growth.experiments");
  const mirror = useMirror();
  return (
    <ConfirmDialog
      trigger={t("delete")}
      triggerLabel={t("deleteConfirm")}
      triggerVariant="quiet"
      title={t("deleteTitle")}
      body={t("deleteBody")}
      confirm={t("deleteConfirm")}
      cancel={t("deleteCancel")}
      onConfirm={() => {
        mirror.store?.update(deleteExperiment(id));
        onGone();
      }}
    />
  );
}
