"use client";

import type { Route } from "next";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { Button, LinkButton } from "@/components/ui/button";
import { Choice, FieldError } from "@/components/ui/field";
import { LoadingBlock } from "@/components/ui/page";
import { useLocalDate } from "@/i18n/use-local-date";
import type { Persistence } from "@/lib/store/browser-store";
import { CONSENT_VERSION, hasConsent } from "@/lib/store/schema";
import { useMirror } from "@/lib/store/use-mirror";

const STATEMENTS = ["adult", "understood", "storage"] as const;
type Statement = (typeof STATEMENTS)[number];

export function ConsentForm({ next }: { next: Route }) {
  const t = useTranslations("Start.form");
  const common = useTranslations("Common");
  const localDate = useLocalDate();
  const router = useRouter();
  const mirror = useMirror();
  const form = useRef<HTMLFormElement>(null);
  const [agreed, setAgreed] = useState<Record<Statement, boolean>>({
    adult: false,
    understood: false,
    storage: false,
  });
  const [persistence, setPersistence] = useState<Persistence>("device");
  const [submitted, setSubmitted] = useState(false);

  if (!mirror.ready) return <LoadingBlock label={common("loading")} />;
  const { mode, snapshot, store } = mirror;

  if (hasConsent(snapshot.state) && snapshot.state.consent) {
    return (
      <div className="rounded-card border border-brand bg-brand-soft p-5">
        <p className="mb-4 font-semibold">
          {t("alreadyAgreed", {
            date: localDate(snapshot.state.consent.acceptedAt),
          })}
        </p>
        <LinkButton href={next}>{t("continue")}</LinkButton>
      </div>
    );
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const missing = STATEMENTS.find((statement) => !agreed[statement]);
    if (missing) {
      setSubmitted(true);
      form.current?.querySelector<HTMLInputElement>(`[name="${missing}"]`)?.focus();
      return;
    }
    store.setPersistence(persistence);
    store.update((state) => ({
      ...state,
      consent: { version: CONSENT_VERSION, acceptedAt: new Date().toISOString() },
    }));
    router.push(next);
  };

  return (
    <form ref={form} onSubmit={onSubmit} noValidate className="space-y-8">
      <fieldset>
        <legend className="mb-3 text-xl font-bold">{t("agreeTitle")}</legend>
        <div className="space-y-3">
          {STATEMENTS.map((statement) => {
            const invalid = submitted && !agreed[statement];
            return (
              <div key={statement}>
                <Choice
                  type="checkbox"
                  name={statement}
                  label={t(`${statement}.label`)}
                  checked={agreed[statement]}
                  invalid={invalid}
                  aria-describedby={invalid ? `${statement}-error` : undefined}
                  onChange={(event) =>
                    setAgreed({ ...agreed, [statement]: event.target.checked })
                  }
                />
                {invalid ? (
                  <FieldError id={`${statement}-error`}>{t(`${statement}.error`)}</FieldError>
                ) : null}
              </div>
            );
          })}
        </div>
      </fieldset>

      {mode === "live" ? (
        <fieldset>
          <legend className="mb-3 text-xl font-bold">{t("keepTitle")}</legend>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {(["device", "tab"] as const).map((option) => (
              <Choice
                key={option}
                type="radio"
                name="persistence"
                value={option}
                label={t(`keep.${option}.label`)}
                hint={t(`keep.${option}.hint`)}
                checked={persistence === option}
                onChange={() => setPersistence(option)}
              />
            ))}
          </div>
        </fieldset>
      ) : null}

      <Button type="submit" className="w-full sm:w-auto">
        {t("submit")}
      </Button>
    </form>
  );
}
