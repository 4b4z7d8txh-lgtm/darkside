import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { Card } from "@/components/ui/card";
import { Container, PageHeader } from "@/components/ui/page";
import { getConstruct } from "@/content";
import { methodSections } from "@/content/en-GB/methods";
import { referenceUrl } from "@/lib/instruments/citation";
import { normInScoringUnit } from "@/lib/instruments/interpret";
import {
  getCitations,
  getReferences,
  getSummaries,
  type InstrumentSummary,
} from "@/lib/instruments/registry";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Methods");
  return { title: t("title"), description: t("intro") };
}

const CITATIONS = getCitations();

/** Citation links to the list at the foot of this page. */
function Sources({ ids }: { ids: string[] }) {
  return (
    <>
      {" ("}
      {ids.map((id, i) => (
        <span key={id}>
          {i > 0 ? "; " : null}
          <a href={`#ref-${id}`} className="link">
            {CITATIONS[id]}
          </a>
        </span>
      ))}
      {")"}
    </>
  );
}

export default async function MethodsPage() {
  const t = await getTranslations("Methods");
  const instruments = getSummaries("live");
  return (
    <Container width="text">
      <PageHeader title={t("title")} intro={t("intro")} />

      <nav aria-labelledby="contents" className="mb-12">
        <h2 id="contents" className="mb-2 text-lg font-bold">
          {t("contents")}
        </h2>
        <ul className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
          {[
            ...methodSections.map(({ id, title }) => ({ id, title })),
            { id: "questionnaires", title: t("questionnaires") },
            { id: "sources", title: t("sources") },
          ].map(({ id, title }) => (
            <li key={id}>
              <a href={`#${id}`} className="link inline-flex min-h-11 items-center">
                {title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="space-y-10">
        {methodSections.map((section) => (
          <section key={section.id} aria-labelledby={section.id}>
            <h2 id={section.id} className="mb-3 text-2xl font-bold">
              {section.title}
            </h2>
            <div className="prose-measure space-y-3">
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph.text}>
                  {paragraph.text}
                  {paragraph.sources ? <Sources ids={paragraph.sources} /> : null}
                </p>
              ))}
              {section.formula ? (
                <p className="rounded-control bg-sunken px-4 py-3">
                  <span className="font-semibold">{section.formula.label}:</span>{" "}
                  {section.formula.text}
                </p>
              ) : null}
            </div>
          </section>
        ))}
      </div>

      <section aria-labelledby="questionnaires" className="mt-14">
        <h2 id="questionnaires" className="mb-4 text-2xl font-bold">
          {t("questionnaires")}
        </h2>
        <div className="space-y-6">
          {instruments.map((instrument) => (
            <InstrumentDetails key={instrument.id} instrument={instrument} />
          ))}
        </div>
      </section>

      <SourceList />
    </Container>
  );
}

async function InstrumentDetails({ instrument }: { instrument: InstrumentSummary }) {
  const t = await getTranslations("Methods.instrument");
  const heading = `about-${instrument.id}`;
  const { min, max, minLabel, maxLabel } = instrument.responseScale;
  return (
    <Card>
      <article aria-labelledby={heading}>
        <h3 id={heading} className="text-xl font-bold">
          {instrument.name}
        </h3>
        <p className="text-muted">
          {t("known", { name: instrument.shortName, version: instrument.version })}
        </p>
        <dl className="mt-4 space-y-3">
          {instrument.citation ? (
            <Row label={t("source")}>
              <a href={`#ref-${instrument.citation}`} className="link">
                {CITATIONS[instrument.citation]}
              </a>
            </Row>
          ) : null}
          <Row label={t("measures")}>{instrument.measures}</Row>
          <Row label={t("format")}>
            {t("formatBody", {
              count: instrument.itemCount,
              reverse: instrument.reverseCount,
              min,
              max,
              minLabel,
              maxLabel,
              method: instrument.scoring.method,
            })}
          </Row>
          <Row label={t("wording")}>
            {instrument.itemTextSource.summary}
            <Sources ids={instrument.itemTextSource.sources} />
          </Row>
          {instrument.observer ? (
            <Row label={t("observer")}>
              {instrument.observer.note}
              <Sources ids={[instrument.observer.method]} />
            </Row>
          ) : null}
          {instrument.retest.length > 0 ? (
            <Row label={t("retest")}>
              {instrument.retest.map((retest) => (
                <span key={retest.source}>
                  {t("retestBody", { value: retest.value, interval: retest.interval })}{" "}
                  {retest.note}
                  <Sources ids={[retest.source]} />
                </span>
              ))}
            </Row>
          ) : null}
          <Row label={t("limits")}>
            <ul className="list-disc space-y-1 pl-5">
              {instrument.limits.map((limit) => (
                <li key={limit}>{limit}</li>
              ))}
            </ul>
          </Row>
          <Row label={t("licence")}>
            <strong className="font-semibold">
              {t(`licenceStatus.${instrument.licence.status}`)}
            </strong>{" "}
            {instrument.licence.note}
          </Row>
        </dl>
        <NormTable instrument={instrument} />
      </article>
    </Card>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="sm:grid sm:grid-cols-[10rem_1fr] sm:gap-4">
      <dt className="font-semibold text-muted">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/** Published averages, shown in the unit people see their score in. */
async function NormTable({ instrument }: { instrument: InstrumentSummary }) {
  const t = await getTranslations("Methods.norms");
  const format = await getFormatter();
  if (instrument.norms.length === 0) return <p className="mt-5 font-semibold">{t("none")}</p>;
  const two = (value: number) =>
    format.number(value, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const groups = [...new Map(instrument.norms.map((norm) => [norm.sample.label, norm])).values()];
  return (
    <div className="mt-6">
      <h4 className="mb-1 font-bold">{t("title")}</h4>
      <ul className="mb-3 list-disc space-y-1 pl-5">
        {groups.map((norm) => (
          <li key={norm.sample.label}>
            <span className="font-medium">{norm.sample.label}:</span> {norm.sample.description}
            <Sources ids={[norm.source]} />
          </li>
        ))}
      </ul>
      <div
        className="overflow-x-auto"
        role="region"
        aria-label={t("tableLabel", { name: instrument.name })}
        tabIndex={0}
      >
        <table className="w-full min-w-[38rem] text-left text-base">
          <thead>
            <tr className="border-b border-control">
              {(["scale", "group", "mean", "sd", "n", "reliability"] as const).map((column) => (
                <th key={column} scope="col" className="py-2 pr-4 align-bottom font-semibold">
                  {t(column)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {instrument.norms.map((norm) => {
              const subscale = instrument.subscales.find((entry) => entry.id === norm.subscaleId)!;
              const unit = normInScoringUnit(norm, instrument.scoring.method, subscale.itemCount);
              return (
                <tr key={norm.id} className="border-b border-line align-top last:border-b-0">
                  <th scope="row" className="py-2 pr-4 font-medium">
                    {getConstruct(subscale.construct).title}
                  </th>
                  <td className="py-2 pr-4">{norm.sample.label}</td>
                  <td className="py-2 pr-4 tabular-nums">{two(unit.mean)}</td>
                  <td className="py-2 pr-4 tabular-nums">{two(unit.sd)}</td>
                  <td className="py-2 pr-4 tabular-nums">{format.number(norm.n)}</td>
                  <td className="py-2 tabular-nums">{two(norm.reliability.value)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

async function SourceList() {
  const t = await getTranslations("Methods");
  const references = Object.entries(getReferences())
    .filter(([, reference]) => reference.scope !== "research-notes")
    .sort(([, a], [, b]) => a.authors.localeCompare(b.authors, "en") || a.year - b.year);
  return (
    <section aria-labelledby="sources" className="mt-14">
      <h2 id="sources" className="text-2xl font-bold">
        {t("sources")}
      </h2>
      <p className="prose-measure mt-2 mb-5">{t("sourcesIntro")}</p>
      <ul className="space-y-4">
        {references.map(([id, reference]) => {
          const url = referenceUrl(reference);
          return (
            <li key={id} id={`ref-${id}`} className="scroll-mt-6 target:bg-brand-soft">
              {reference.authors} ({reference.year}). <cite>{reference.title}</cite>.{" "}
              {reference.container}.{" "}
              {url ? (
                <a href={url} className="link break-words" rel="noreferrer">
                  {reference.doi ? `doi:${reference.doi}` : t("sourceLink")}
                </a>
              ) : null}{" "}
              <span className="text-muted">{t(`read.${reference.read}`)}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
