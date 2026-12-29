"use client";

import { CalendarPlus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { FindingList } from "@/components/results/findings";
import { ContactLines } from "@/components/support/contacts";
import { Button, LinkButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Disclosure } from "@/components/ui/disclosure";
import { Choice, FieldError } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { getModule } from "@/content";
import { checkInFinding } from "@/content/en-GB/growth";
import { downloadText } from "@/lib/download";
import { addCheckIn } from "@/lib/growth/actions";
import { HABIT_ANSWERS } from "@/lib/growth/habits";
import { MODULE_IDS, type ModuleId } from "@/lib/growth/modules";
import { checkInStatus, openExperiments } from "@/lib/growth/progress";
import { weeklyReminder } from "@/lib/growth/reminder";
import type { Citations } from "@/lib/instruments/registry";
import { randomId } from "@/lib/random";
import type { HabitAnswer } from "@/lib/store/schema";
import { useMirror } from "@/lib/store/use-mirror";
import { CheckInHistory } from "./check-in-history";
import { useWriting } from "./use-writing";
import { WritingField } from "./writing-field";

const FORM = "check-in";
const FEELINGS = ["fine", "hard", "talk"] as const;

export function CheckInView({ citations }: { citations: Citations }) {
  const t = useTranslations("Growth.checkIn");
  const mirror = useMirror();
  const [now] = useState(() => new Date());
  const [again, setAgain] = useState(false);
  const [saved, setSaved] = useState(false);
  const savedHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (saved) savedHeading.current?.focus();
  }, [saved]);

  if (!mirror.ready) return null;
  const { checkIns, experiments } = mirror.snapshot.state.growth;
  const showForm = !saved && (again || checkInStatus(checkIns, now).ready);
  const waiting = openExperiments(experiments).length;

  return (
    <div className="space-y-12">
      {saved ? (
        <section
          aria-labelledby="saved"
          className="rounded-card border border-brand bg-brand-soft p-5"
        >
          <h2 id="saved" ref={savedHeading} tabIndex={-1} className="text-xl font-bold">
            {t("savedTitle")}
          </h2>
          <p className="mt-1">{t("saved")}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <LinkButton href="/growth">{t("next")}</LinkButton>
            {waiting > 0 ? (
              <LinkButton href="/growth/experiments" variant="secondary">
                {t("toExperiments", { count: waiting })}
              </LinkButton>
            ) : null}
          </div>
        </section>
      ) : null}

      {showForm ? <CheckInForm onSaved={() => setSaved(true)} /> : null}

      <CheckInHistory checkIns={checkIns} />
      {!showForm && !saved ? (
        <Button variant="secondary" onClick={() => setAgain(true)}>
          {t("again")}
        </Button>
      ) : null}

      <Reminder />
      <Disclosure summary={t("research")}>
        <FindingList findings={[checkInFinding]} citations={citations} />
      </Disclosure>
    </div>
  );
}

function CheckInForm({ onSaved }: { onSaved: () => void }) {
  const t = useTranslations("Growth.checkIn");
  const { mirror, fields, type } = useWriting(FORM);
  const [feeling, setFeeling] = useState<(typeof FEELINGS)[number] | null>(null);
  const [tried, setTried] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const answerTo = (id: ModuleId) => HABIT_ANSWERS.find((answer) => answer.id === fields[id]);

  const save = () => {
    const firstMissing = MODULE_IDS.find((id) => !answerTo(id));
    if (firstMissing) {
      setTried(true);
      form.current?.querySelector<HTMLInputElement>(`input[name="${firstMissing}"]`)?.focus();
      return;
    }
    const habits = Object.fromEntries(
      MODULE_IDS.map((id) => [id, answerTo(id)?.value ?? null]),
    ) as Record<ModuleId, HabitAnswer>;
    const stamp = { id: randomId(), at: new Date().toISOString() };
    mirror.store?.update(addCheckIn(habits, fields.note ?? "", stamp, FORM));
    onSaved();
  };

  return (
    <form
      ref={form}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
      className="space-y-10"
    >
      <fieldset>
        <legend className="text-2xl font-bold">{t("feeling")}</legend>
        <p className="mt-1 mb-3 text-muted">{t("feelingHint")}</p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {FEELINGS.map((value) => (
            <Choice
              key={value}
              type="radio"
              name="feeling"
              label={t(`feelingOption.${value}`)}
              checked={feeling === value}
              onChange={() => setFeeling(value)}
              className="gap-2 p-3"
            />
          ))}
        </div>
        <div role="status">
          {feeling === "hard" || feeling === "talk" ? (
            <div className="mt-3 rounded-card border border-brand bg-brand-soft p-5">
              <p className="mb-4">{t(`${feeling}Reply`)}</p>
              {feeling === "talk" ? (
                <div className="mb-4">
                  <ContactLines topics={["distress"]} />
                </div>
              ) : null}
              <LinkButton
                href={feeling === "talk" ? "/support" : "/professional-help"}
                variant="secondary"
              >
                {t(`${feeling}Action`)}
              </LinkButton>
            </div>
          ) : null}
        </div>
      </fieldset>

      <section aria-labelledby="habits">
        <h2 id="habits" className="text-2xl font-bold">
          {t("habits")}
        </h2>
        <Notice title={t("experimental")} headingLevel="p" className="mt-4 mb-6">
          <p>{t("experimentalBody")}</p>
        </Notice>
        <div className="space-y-6">
          {MODULE_IDS.map((id) => {
            const missing = tried && !answerTo(id);
            return (
              <fieldset key={id} aria-describedby={missing ? `${id}-error` : undefined}>
                <legend className="mb-2 text-lg font-semibold">{getModule(id).habit}</legend>
                <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
                  {HABIT_ANSWERS.map((answer) => (
                    <Choice
                      key={answer.id}
                      type="radio"
                      name={id}
                      label={t(`answer.${answer.id}`)}
                      checked={fields[id] === answer.id}
                      invalid={missing}
                      onChange={() => type(id, answer.id)}
                      className="gap-2 p-3"
                    />
                  ))}
                </div>
                <FieldError id={`${id}-error`}>{missing ? t("missing") : null}</FieldError>
              </fieldset>
            );
          })}
        </div>
      </section>

      <WritingField
        label={t("note")}
        hint={t("noteHint")}
        rows={3}
        value={fields.note ?? ""}
        onChange={(text) => type("note", text)}
      />
      <Button type="submit">{t("save")}</Button>
    </form>
  );
}

function Reminder() {
  const t = useTranslations("Growth.checkIn.reminder");
  return (
    <Card>
      <h2 className="text-xl font-bold">{t("title")}</h2>
      <p className="prose-measure mt-1 mb-4">{t("body", { name: t("name") })}</p>
      <Button
        variant="secondary"
        onClick={() =>
          downloadText(
            "weekly-check-in.ics",
            "text/calendar",
            weeklyReminder(t("name"), new Date(), randomId()),
          )
        }
      >
        <CalendarPlus aria-hidden="true" />
        {t("action")}
      </Button>
    </Card>
  );
}
