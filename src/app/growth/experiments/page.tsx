import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ConsentGate } from "@/components/consent/consent-gate";
import { ExperimentsView } from "@/components/growth/experiments-view";
import { GrowthLink } from "@/components/growth/growth-link";
import { Container, PageHeader } from "@/components/ui/page";
import { getCitations } from "@/lib/instruments/registry";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Growth.experiments");
  return { title: t("title") };
}

export default async function ExperimentsPage() {
  const t = await getTranslations("Growth.experiments");
  return (
    <Container width="text">
      <GrowthLink />
      <PageHeader title={t("title")} intro={t("intro")} />
      <ConsentGate next="/growth/experiments">
        <ExperimentsView citations={getCitations()} />
      </ConsentGate>
    </Container>
  );
}
