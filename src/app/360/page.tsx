import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { RoundView } from "@/components/round/round-view";
import { Container, PageHeader } from "@/components/ui/page";
import { getCitations, getSummaries } from "@/lib/instruments/registry";
import { roundsAvailable } from "@/lib/round/form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Round");
  return { title: t("title"), description: t("intro") };
}

export default async function RoundPage() {
  const t = await getTranslations("Round");
  return (
    <Container width="text">
      <PageHeader title={t("title")} intro={t("intro")} />
      <RoundView
        available={roundsAvailable()}
        instruments={[...getSummaries("live"), ...getSummaries("demo")]}
        citations={getCitations()}
      />
    </Container>
  );
}
