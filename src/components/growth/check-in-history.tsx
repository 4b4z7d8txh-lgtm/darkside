"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Disclosure } from "@/components/ui/disclosure";
import { getModule } from "@/content";
import { useLocalDate } from "@/i18n/use-local-date";
import { deleteCheckIn } from "@/lib/growth/actions";
import { HABIT_ANSWERS, habitAnswerOf } from "@/lib/growth/habits";
import { MODULE_IDS } from "@/lib/growth/modules";
import { newestFirst } from "@/lib/growth/progress";
import type { CheckIn } from "@/lib/store/schema";
import { useMirror } from "@/lib/store/use-mirror";
import { HabitMark } from "./habit-mark";

/** Habits down the side, weeks across. A real table, so it reads the same without the marks. */
export function CheckInHistory({ checkIns }: { checkIns: readonly CheckIn[] }) {
  const t = useTranslations("Growth.checkIn");
  const localDate = useLocalDate();
  const mirror = useMirror();
  const heading = useRef<HTMLHeadingElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const newest = newestFirst(checkIns, (checkIn) => checkIn.at);
  const weeks = newest.toReversed();

  // Time runs left to right, so start at the newest week.
  useEffect(() => {
    if (scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth;
  }, [weeks.length]);

  return (
    <section aria-labelledby="history">
      <h2 id="history" ref={heading} tabIndex={-1} className="text-2xl font-bold">
        {t("history")}
      </h2>
      {newest.length === 0 ? (
        <p className="mt-2 text-muted">{t("historyNone")}</p>
      ) : (
        <>
          <ul className="mt-3 mb-4 flex flex-wrap gap-x-6 gap-y-2">
            {HABIT_ANSWERS.map(({ id, value }) => (
              <li key={id} className="flex items-center gap-2">
                <HabitMark answer={value} />
                {t(`answer.${id}`)}
              </li>
            ))}
          </ul>
          <div
            ref={scroller}
            role="region"
            aria-labelledby="history"
            tabIndex={0}
            // Positioned, so the hidden words in the cells scroll along instead of widening the page.
            className="relative overflow-x-auto rounded-card border border-line bg-surface"
          >
            <table className="text-left">
              <thead>
                <tr className="border-b border-control">
                  <th
                    scope="col"
                    className="sticky left-0 min-w-40 bg-surface py-2.5 pr-4 pl-4 font-semibold sm:min-w-80"
                  >
                    {t("habit")}
                  </th>
                  {weeks.map((week) => (
                    <th
                      key={week.id}
                      scope="col"
                      className="px-3 py-2.5 text-center font-semibold whitespace-nowrap"
                    >
                      {localDate(week.at, "day")}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MODULE_IDS.map((id) => (
                  <tr key={id} className="border-b border-line last:border-b-0">
                    <th
                      scope="row"
                      className="sticky left-0 bg-surface py-2.5 pr-4 pl-4 font-normal"
                    >
                      {getModule(id).habit}
                    </th>
                    {weeks.map((week) => {
                      const answer = week.habits[id] ?? null;
                      return (
                        <td key={week.id} className="px-3 py-2.5">
                          <span className="flex justify-center">
                            <HabitMark answer={answer} />
                            <span className="sr-only">{t(`answer.${habitAnswerOf(answer)}`)}</span>
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Disclosure summary={t("notes")} className="mt-3">
            <ul className="divide-y divide-line border-y border-line">
              {newest.map((checkIn) => {
                const date = localDate(checkIn.at);
                return (
                  <li
                    key={checkIn.id}
                    className="flex flex-wrap items-start justify-between gap-x-6 gap-y-1 py-3"
                  >
                    <div className="min-w-0 flex-1 basis-64">
                      <p className="font-semibold">{date}</p>
                      <p className="prose-measure wrap-anywhere whitespace-pre-wrap">
                        {checkIn.note || <span className="text-muted">{t("noNote")}</span>}
                      </p>
                    </div>
                    <ConfirmDialog
                      trigger={t("deleteShort")}
                      triggerLabel={t("delete", { date })}
                      triggerVariant="quiet"
                      triggerClassName="-mx-3"
                      title={t("deleteTitle")}
                      body={t("deleteBody", { date })}
                      confirm={t("deleteConfirm")}
                      cancel={t("deleteCancel")}
                      onConfirm={() => {
                        mirror.store?.update(deleteCheckIn(checkIn.id));
                        heading.current?.focus();
                      }}
                    />
                  </li>
                );
              })}
            </ul>
          </Disclosure>
        </>
      )}
    </section>
  );
}
