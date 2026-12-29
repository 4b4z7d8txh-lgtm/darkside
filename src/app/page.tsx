import { ArrowRight } from "lucide-react";
import type { Route } from "next";
import { useTranslations } from "next-intl";
import Link from "next/link";
import type { ReactNode } from "react";
import { ExampleResult } from "@/components/home/example-result";
import {
  GrowthPreview,
  PatternPreview,
  RoundPreview,
  StatementPreview,
} from "@/components/home/previews";
import { LinkButton } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Container } from "@/components/ui/page";
import { cn } from "@/lib/cn";
import { EXERCISES } from "@/lib/growth/modules";
import {
  getCitations,
  getInstrument,
  getSummaries,
  type InstrumentSummary,
} from "@/lib/instruments/registry";
import { roundsAvailable } from "@/lib/round/form";
import { OBSERVED } from "@/lib/round/rules";

const WONT = ["diagnose", "label", "send", "invent"] as const;

export default function HomePage() {
  const open = getSummaries("live").filter((entry) => entry.blockReasons.length === 0);
  return (
    <div className="space-y-20 sm:space-y-28">
      <Hero instruments={open} />
      <Doing instruments={open} />
      <Wont />
      <Sources instruments={open} />
      <Support />
    </div>
  );
}

function Hero({ instruments }: { instruments: InstrumentSummary[] }) {
  const t = useTranslations("Home");
  const example = instruments.find((entry) => entry.id === "sd4");
  const shortest = instruments.toSorted((a, b) => a.itemCount - b.itemCount)[0];
  return (
    <Container className="grid grid-cols-1 items-center gap-12 content-center md:min-h-[calc(100svh-10rem)] lg:min-h-[min(42rem,calc(100svh-10rem))] lg:grid-cols-[1.1fr_1fr] lg:gap-16">
      <div>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">{t("title")}</h1>
        <p className="prose-measure mt-6 text-xl text-muted">{t("intro")}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <LinkButton href="/assess" className="min-h-12 px-6 text-lg">
            {t("start")}
          </LinkButton>
          <LinkButton href="/demo" variant="secondary" className="min-h-12 px-6 text-lg">
            {t("demo")}
          </LinkButton>
        </div>
        {shortest ? (
          <p className="mt-6">
            {t("facts", {
              count: instruments.length,
              items: shortest.itemCount,
              minutes: shortest.minutes,
            })}
          </p>
        ) : null}
      </div>
      {example ? <ExampleResult instrument={example} /> : null}
    </Container>
  );
}

function Doing({ instruments }: { instruments: InstrumentSummary[] }) {
  const t = useTranslations("Home.do");
  const lengths = instruments.map((entry) => entry.itemCount);
  const habits = instruments.find((entry) => entry.id === OBSERVED.live);
  const statements = getInstrument(OBSERVED.live);
  const rounds = roundsAvailable() && habits;
  return (
    <Container>
      <section aria-labelledby="do">
        <h2 id="do" className="mb-8 text-3xl font-bold tracking-tight sm:text-4xl">
          {t("title")}
        </h2>
        <ul className={cn("grid grid-cols-1 gap-6", rounds ? "md:grid-cols-2" : "lg:grid-cols-3")}>
          <Way
            href="/assess"
            title={t("assess.title")}
            body={t("assess.body", {
              count: instruments.length,
              min: Math.min(...lengths),
              max: Math.max(...lengths),
            })}
            action={t("assess.action")}
          >
            {statements ? <StatementPreview instrument={statements} /> : null}
          </Way>
          <Way
            href="/impact"
            title={t("impact.title")}
            body={t("impact.body")}
            action={t("impact.action")}
          >
            <PatternPreview />
          </Way>
          <Way
            href="/growth"
            title={t("growth.title")}
            body={t("growth.body", { count: EXERCISES.length })}
            action={t("growth.action")}
          >
            <GrowthPreview />
          </Way>
          {rounds ? (
            <Way
              href="/360"
              title={t("round.title")}
              body={t("round.body")}
              action={t("round.action")}
            >
              <RoundPreview instrument={rounds} />
            </Way>
          ) : null}
        </ul>
      </section>
    </Container>
  );
}

function Way({
  href,
  title,
  body,
  action,
  children,
}: {
  href: Route;
  title: string;
  body: string;
  action: string;
  children: ReactNode;
}) {
  return (
    <li className="group relative row-span-2 grid grid-rows-subgrid gap-0 overflow-hidden rounded-card border border-line bg-surface transition-[transform,border-color] duration-150 hover:-translate-y-0.5 hover:border-brand">
      <div
        aria-hidden="true"
        className="flex min-h-60 min-w-0 items-center justify-center border-b border-line bg-sunken p-5 sm:p-6"
      >
        {children}
      </div>
      <div className="flex min-w-0 flex-col p-5 sm:p-6">
        <h3 className="text-xl font-bold">{title}</h3>
        <p className="mt-2 mb-3">{body}</p>
        <Link
          href={href}
          className="link mt-auto inline-flex min-h-11 items-center gap-2 self-start font-semibold after:absolute after:inset-0 after:rounded-card"
        >
          {action}
          <ArrowRight
            aria-hidden="true"
            className="size-5 shrink-0 transition-transform group-hover:translate-x-0.5"
          />
        </Link>
      </div>
    </li>
  );
}

function Wont() {
  const t = useTranslations("Home.wont");
  return (
    <section aria-labelledby="wont" className="border-y border-line bg-surface py-16 sm:py-24">
      <Container>
        <h2 id="wont" className="mb-10 text-3xl font-bold tracking-tight sm:text-4xl">
          {t("title")}
        </h2>
        <dl className="grid grid-cols-1 gap-x-16 gap-y-10 sm:grid-cols-2">
          {WONT.map((item) => (
            <div key={item} className="border-l-4 border-brand pl-5">
              <dt className="text-xl font-bold">{t(`${item}.title`)}</dt>
              <dd className="mt-2">{t(`${item}.body`)}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}

function Sources({ instruments }: { instruments: InstrumentSummary[] }) {
  const t = useTranslations("Home");
  const citations = getCitations();
  return (
    <Container>
      <section aria-labelledby="sources">
        <h2 id="sources" className="mb-8 text-3xl font-bold tracking-tight sm:text-4xl">
          {t("sources.title")}
        </h2>
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-control">
              <th scope="col" className="py-3 pr-6 font-semibold">
                {t("sources.name")}
              </th>
              <th scope="col" className="py-3 pr-6 font-semibold max-sm:hidden">
                {t("sources.length")}
              </th>
              <th scope="col" className="py-3 font-semibold">
                {t("sources.published")}
              </th>
            </tr>
          </thead>
          <tbody>
            {instruments.map((instrument) => (
              <tr key={instrument.id} className="border-b border-line align-top">
                <th scope="row" className="py-3 pr-6 font-semibold">
                  {instrument.name}
                  <span className="block font-normal text-muted sm:hidden">
                    {t("sources.statements", { count: instrument.itemCount })}
                  </span>
                </th>
                <td className="py-3 pr-6 tabular-nums max-sm:hidden">{instrument.itemCount}</td>
                <td className="py-3">
                  {instrument.citation ? (
                    <Link href={`/methods#ref-${instrument.citation}` as Route} className="link">
                      {citations[instrument.citation]}
                    </Link>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <LinkButton href="/assess">{t("start")}</LinkButton>
          <LinkButton href="/methods" variant="secondary">
            {t("sources.action")}
          </LinkButton>
        </div>
      </section>
    </Container>
  );
}

function Support() {
  const t = useTranslations("Home.support");
  return (
    <Container>
      <Notice tone="care" title={t("title")}>
        <p className="prose-measure">{t("body")}</p>
        <LinkButton href="/support" variant="secondary" className="mt-4">
          {t("action")}
        </LinkButton>
      </Notice>
    </Container>
  );
}
