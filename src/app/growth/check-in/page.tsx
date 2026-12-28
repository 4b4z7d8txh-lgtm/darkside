import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ConsentGate } from "@/components/consent/consent-gate";
import { CheckInView } from "@/components/growth/check-in-view";
import { GrowthLink } from "@/components/growth/growth-link";
import { Container, PageHeader } from "@/components/ui/page";
import { getCitations } from "@/lib/instruments/registry";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Growth.checkIn");
  return { title: t("title") };
}

export default async function CheckInPage() {
  const t = await getTranslations("Growth.checkIn");
  return (
    <Container width="text">
      <GrowthLink />
      <PageHeader title={t("title")} intro={t("intro")} />
      <ConsentGate next="/growth/check-in">
        <CheckInView citations={getCitations()} />
      </ConsentGate>
    </Container>
  );
}
