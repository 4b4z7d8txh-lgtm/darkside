import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { InstrumentList } from "@/components/assess/instrument-list";
import { Container, PageHeader } from "@/components/ui/page";
import { getSummaries } from "@/lib/instruments/registry";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Assess");
  return { title: t("title") };
}

export default async function AssessPage() {
  const t = await getTranslations("Assess");
  return (
    <Container>
      <PageHeader title={t("title")} intro={t("intro")} />
      <InstrumentList instruments={[...getSummaries("live"), ...getSummaries("demo")]} />
    </Container>
  );
}
