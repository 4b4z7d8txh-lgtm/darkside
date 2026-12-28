import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { HistoryView } from "@/components/results/history-view";
import { Container, PageHeader } from "@/components/ui/page";
import { getCitations, getSummaries } from "@/lib/instruments/registry";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Results");
  return { title: t("title"), robots: { index: false } };
}

export default async function ResultsPage() {
  const t = await getTranslations("Results");
  return (
    <Container>
      <PageHeader title={t("title")} intro={t("intro")} />
      <HistoryView
        instruments={[...getSummaries("live"), ...getSummaries("demo")]}
        citations={getCitations()}
      />
    </Container>
  );
}
