"use client";

import { Copy, Undo2 } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
  type ReactNode,
} from "react";
import { useCopy } from "@/components/round/use-copy";
import { useProblem } from "@/components/round/use-problem";
import { Questions } from "@/components/runner/questions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Disclosure } from "@/components/ui/disclosure";
import { Choice, FieldError } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { LoadingBlock } from "@/components/ui/page";
import { hasNoVariance } from "@/lib/instruments/quality";
import type { InstrumentFile } from "@/lib/instruments/schema";
import { scoreInstrument } from "@/lib/instruments/scoring";
import { randomSeed } from "@/lib/random";
import { askInvitation, sendTotals, takeBack, type Problem } from "@/lib/round/api";
import { KEY_PATTERN } from "@/lib/round/codes";
import { MIN_ANSWERS, OPEN_DAYS, toTotals } from "@/lib/round/rules";
import { newDraft } from "@/lib/session/questionnaire";
import type { Draft } from "@/lib/store/schema";
import { TakeBack } from "./take-back";

function subscribeToHash(listener: () => void) {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}

/** The key behind the “#”. null until the browser has taken over from the server. */
function useLinkKey(): string | null {
  return useSyncExternalStore(
    subscribeToHash,
    () => window.location.hash.slice(1),
    () => null,
  );
}

type Step =
  | { at: "intro" }
  | { at: "questions" }
  | { at: "same" }
  | { at: "nothing" }
  | { at: "sending" }
  | { at: "problem"; problem: Problem }
  | { at: "done"; code: string }
  | { at: "taken-back" };

/** What the server says about the link. */
type Answer = { key: string; state: "open" | "full" | "ended" | Problem };

export function RateView({ form }: { form: InstrumentFile | null }) {
  const t = useTranslations("Rate");
  const problemText = useProblem();
  const key = useLinkKey();
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [step, setStep] = useState<Step>({ at: "intro" });
  const [draft, setDraft] = useState<Draft | null>(null);
  const [attempt, setAttempt] = useState(0);
  const complete = key !== null && KEY_PATTERN.test(key);

  useEffect(() => {
    if (!key || !complete) return;
    let current = true;
    void askInvitation(key).then((reply) => {
      if (current) setAnswer({ key, state: reply.ok ? reply.data.state : reply.problem });
    });
    return () => {
      current = false;
    };
  }, [key, complete, attempt]);

  const send = async (last: Draft, evenIfSame = false) => {
    if (!form || !key) return;
    const totals = toTotals(scoreInstrument(form, last.answers, "live"));
    if (Object.values(totals).every((total) => total === null)) return setStep({ at: "nothing" });
    if (!evenIfSame && hasNoVariance(form, last.answers)) return setStep({ at: "same" });
    setStep({ at: "sending" });
    const reply = await sendTotals(key, totals);
    if (reply.ok) setStep({ at: "done", code: reply.data.code });
    else if (reply.problem === "full" || reply.problem === "ended") {
      setAnswer({ key, state: reply.problem });
      setStep({ at: "intro" });
    } else setStep({ at: "problem", problem: reply.problem });
  };

  const backToStart = () => {
    if (draft) setDraft({ ...draft, page: 0 });
    setStep({ at: "questions" });
  };

  if (step.at === "taken-back") {
    return <Message title={t("takenBack.title")} body={t("takenBack.body")} />;
  }
  if (step.at === "done") {
    return <Done code={step.code} onTakenBack={() => setStep({ at: "taken-back" })} />;
  }

  const earlier = (
    <Disclosure summary={t("code.title")} className="mt-10">
      <TakeBack onDone={() => setStep({ at: "taken-back" })} />
    </Disclosure>
  );
  if (key === null) return <LoadingBlock label={t("checking")} />;
  if (!complete) {
    return (
      <Message title={t("incomplete.title")} body={t("incomplete.body")}>
        {earlier}
      </Message>
    );
  }
  if (answer?.key !== key) return <LoadingBlock label={t("checking")} />;
  if (answer.state === "full" || answer.state === "ended") {
    return (
      <Message title={t(`${answer.state}.title`)} body={t(`${answer.state}.body`)}>
        {earlier}
      </Message>
    );
  }
  if (!form || answer.state !== "open") {
    return (
      <Message
        title={t("title")}
        body={problemText(!form || answer.state === "open" ? "off" : answer.state)}
      >
        <Button className="mt-6" onClick={() => setAttempt(attempt + 1)}>
          {t("retry")}
        </Button>
      </Message>
    );
  }

  if (step.at === "sending") return <LoadingBlock label={t("sending")} />;
  if (step.at === "problem" && draft) {
    return (
      <Message title={t("notSent")} body={problemText(step.problem)}>
        <Actions>
          <Button onClick={() => void send(draft, true)}>{t("retry")}</Button>
          <Button variant="secondary" onClick={backToStart}>
            {t("back")}
          </Button>
        </Actions>
      </Message>
    );
  }
  if (step.at === "same" && draft) {
    return (
      <Message title={t("same.title")} body={t("same.body")}>
        <Actions>
          <Button onClick={backToStart}>{t("back")}</Button>
          <Button variant="secondary" onClick={() => void send(draft, true)}>
            {t("same.send")}
          </Button>
        </Actions>
      </Message>
    );
  }
  if (step.at === "nothing") {
    return (
      <Message title={t("nothing.title")} body={t("nothing.body")}>
        <Actions>
          <Button onClick={backToStart}>{t("back")}</Button>
        </Actions>
      </Message>
    );
  }
  if (step.at === "questions" && draft) {
    return (
      <>
        {draft.page === 0 ? <p className="mb-6 text-lg">{form.instructions}</p> : null}
        <Questions
          instrument={form}
          draft={draft}
          finishLabel={t("send")}
          footer={t("unsent")}
          onChange={setDraft}
          onFinish={(last) => {
            setDraft(last);
            void send(last);
          }}
        />
      </>
    );
  }
  return (
    <>
      <Intro
        form={form}
        onStart={() => {
          setDraft(newDraft(form, randomSeed(), new Date()));
          setStep({ at: "questions" });
        }}
      />
      {earlier}
    </>
  );
}

function Actions({ children }: { children: ReactNode }) {
  return <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">{children}</div>;
}

/** A page of its own for each turn things can take. The heading gets the focus. */
function Message({
  title,
  body,
  children,
}: {
  title: string;
  body: string;
  children?: ReactNode;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
  }, [title]);
  return (
    <>
      <h1 ref={heading} tabIndex={-1} className="text-3xl font-bold tracking-tight sm:text-4xl">
        {title}
      </h1>
      <p className="prose-measure mt-3 text-lg">{body}</p>
      {children}
    </>
  );
}

function Intro({ form, onStart }: { form: InstrumentFile; onStart: () => void }) {
  const t = useTranslations("Rate");
  const box = useRef<HTMLInputElement>(null);
  const [agreed, setAgreed] = useState(false);
  const [missing, setMissing] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (agreed) return onStart();
    setMissing(true);
    box.current?.focus();
  };

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{t("title")}</h1>
      <div className="prose-measure mt-3 space-y-3 text-lg">
        <p>{t("intro")}</p>
        <p>{t("who")}</p>
      </div>
      <Notice tone="care" title={t("safetyTitle")} className="mt-6">
        <p>
          {t.rich("safety", {
            link: (chunks) => (
              <Link href="/support" className="link">
                {chunks}
              </Link>
            ),
          })}
        </p>
      </Notice>
      <Card className="mt-6">
        <form onSubmit={submit} noValidate>
          <h2 className="text-xl font-bold">{t("before.title")}</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>{t("before.free")}</li>
            <li>{t("before.averages", { min: MIN_ANSWERS })}</li>
            <li>{t("before.guess")}</li>
            <li>{t("before.stored", { days: OPEN_DAYS })}</li>
            <li>{t("before.length", { count: form.items.length, minutes: form.minutes })}</li>
          </ul>
          <div className="mt-5">
            <Choice
              ref={box}
              type="checkbox"
              name="agree"
              label={t("agree")}
              checked={agreed}
              invalid={missing && !agreed}
              aria-describedby={missing && !agreed ? "agree-error" : undefined}
              onChange={(event) => setAgreed(event.target.checked)}
            />
            {missing && !agreed ? (
              <FieldError id="agree-error">{t("agreeError")}</FieldError>
            ) : null}
          </div>
          <Button type="submit" className="mt-5 w-full sm:w-auto">
            {t("start")}
          </Button>
        </form>
      </Card>
    </>
  );
}

function Done({ code, onTakenBack }: { code: string; onTakenBack: () => void }) {
  const t = useTranslations("Rate.done");
  const problemText = useProblem();
  const { copy, outcome } = useCopy();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);

  const undo = async () => {
    setBusy(true);
    const reply = await takeBack(code);
    setBusy(false);
    // Already gone comes to the same thing.
    if (reply.ok || reply.problem === "ended") onTakenBack();
    else setProblem(reply.problem);
  };

  return (
    <Message title={t("title")} body={t("body")}>
      <Card className="mt-8">
        <h2 className="text-xl font-bold">{t("changeTitle")}</h2>
        <p className="mt-2">{t("changeBody")}</p>
        <p className="my-4 font-mono text-xl font-bold tracking-wide">{code}</p>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Button variant="secondary" onClick={() => void copy(code)}>
            <Copy aria-hidden="true" />
            {t("copy")}
          </Button>
          <Button variant="secondary" disabled={busy} onClick={() => void undo()}>
            <Undo2 aria-hidden="true" />
            {t("takeBack")}
          </Button>
        </div>
        <p role="status" className="not-empty:mt-3">
          {outcome === "copied" ? t("copied") : null}
        </p>
        <p role="alert" className="font-semibold text-danger not-empty:mt-3">
          {problem ? problemText(problem) : null}
        </p>
      </Card>
    </Message>
  );
}
