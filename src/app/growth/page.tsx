import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { GrowthHome } from "@/components/growth/growth-home";
import { Container, PageHeader } from "@/components/ui/page";
import { getCitations, getSummaries } from "@/lib/instruments/registry";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Growth");
  return { title: t("title"), description: t("intro") };
}

export default async function GrowthPage() {
  const t = await getTranslations("Growth");
  return (
    <Container>
      <PageHeader title={t("title")} intro={t("intro")} />
      <GrowthHome
        instruments={[...getSummaries("live"), ...getSummaries("demo")]}
        citations={getCitations()}
      />
    </Container>
  );
}
