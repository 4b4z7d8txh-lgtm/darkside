import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ImpactView } from "@/components/impact/impact-view";
import { Container, PageHeader } from "@/components/ui/page";
import { getCitations, getSummaries } from "@/lib/instruments/registry";
import { roundsAvailable } from "@/lib/round/form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Impact");
  return { title: t("title"), description: t("intro") };
}

export default async function ImpactPage() {
  const t = await getTranslations("Impact");
  return (
    <Container>
      <PageHeader title={t("title")} intro={t("intro")} />
      <ImpactView
        instruments={[...getSummaries("live"), ...getSummaries("demo")]}
        citations={getCitations()}
        rounds={roundsAvailable()}
      />
    </Container>
  );
}
