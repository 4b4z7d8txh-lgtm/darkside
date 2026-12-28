import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ResultList } from "@/components/results/result-list";
import { Container, PageHeader } from "@/components/ui/page";
import { getSummaries } from "@/lib/instruments/registry";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Results");
  return { title: t("title"), robots: { index: false } };
}

export default async function ResultsPage() {
  const t = await getTranslations("Results");
  return (
    <Container width="text">
      <PageHeader title={t("title")} intro={t("intro")} />
      <ResultList instruments={[...getSummaries("live"), ...getSummaries("demo")]} />
    </Container>
  );
}
