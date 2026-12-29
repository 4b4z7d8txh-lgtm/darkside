"use client";

import { useTranslations } from "next-intl";
import { useId, useRef, useState, type FormEvent } from "react";
import { useProblem } from "@/components/round/use-problem";
import { Button } from "@/components/ui/button";
import { FieldError, TextInput } from "@/components/ui/field";
import { takeBack, type Problem } from "@/lib/round/api";
import { readCode } from "@/lib/round/codes";

/** For someone who comes back later with the code they were given. */
export function TakeBack({ onDone }: { onDone: () => void }) {
  const t = useTranslations("Rate.code");
  const problemText = useProblem();
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<"invalid" | "unknown" | Problem | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const code = readCode(text);
    if (!code) {
      setError("invalid");
      input.current?.focus();
      return;
    }
    setBusy(true);
    const reply = await takeBack(code);
    setBusy(false);
    if (reply.ok) return onDone();
    setError(reply.problem === "ended" ? "unknown" : reply.problem);
    input.current?.focus();
  };

  return (
    <form onSubmit={(event) => void submit(event)} noValidate className="max-w-md">
      <label htmlFor={id} className="block font-semibold">
        {t("label")}
      </label>
      <p id={`${id}-hint`} className="mb-2 text-muted">
        {t("hint")}
      </p>
      <TextInput
        ref={input}
        id={id}
        value={text}
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-hint ${id}-error` : `${id}-hint`}
        onChange={(event) => setText(event.target.value)}
      />
      {error ? (
        <FieldError id={`${id}-error`}>
          {error === "invalid" || error === "unknown" ? t(error) : problemText(error)}
        </FieldError>
      ) : null}
      <Button type="submit" variant="secondary" className="mt-3" disabled={busy}>
        {busy ? t("working") : t("action")}
      </Button>
    </form>
  );
}
