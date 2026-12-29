import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Questionnaire } from "@/components/runner/questionnaire";
import { LinkButton } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Container, PageHeader } from "@/components/ui/page";
import { closedBecauseOf, liveBlockReasons } from "@/lib/instruments/gate";
import { getInstrument, getRunnableInstrument } from "@/lib/instruments/registry";

type Props = PageProps<"/assess/[instrumentId]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { instrumentId } = await params;
  return { title: getInstrument(instrumentId)?.name };
}

export default async function InstrumentPage({ params }: Props) {
  const { instrumentId } = await params;
  const instrument = getInstrument(instrumentId);
  if (!instrument) notFound();

  const runnable = getRunnableInstrument(instrumentId, instrument.mode);
  if (runnable) {
    return (
      <Container width="text">
        <Questionnaire instrument={runnable} />
      </Container>
    );
  }

  const t = await getTranslations("Assess.unavailable");
  const why = closedBecauseOf(liveBlockReasons(instrument));
  return (
    <Container width="text">
      <PageHeader title={instrument.name} intro={instrument.measures} />
      <Notice title={t("title")}>
        <p>{t("body", { why })}</p>
        <p>{why === "permission" ? instrument.licence.note : instrument.itemTextSource.summary}</p>
      </Notice>
      <LinkButton href="/assess" className="mt-6">
        {t("action")}
      </LinkButton>
    </Container>
  );
}
