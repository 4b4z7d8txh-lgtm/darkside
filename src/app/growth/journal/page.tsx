import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ConsentGate } from "@/components/consent/consent-gate";
import { GrowthLink } from "@/components/growth/growth-link";
import { JournalView } from "@/components/growth/journal-view";
import { Container, PageHeader } from "@/components/ui/page";
import { isPrompt } from "@/content";
import { getCitations } from "@/lib/instruments/registry";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Growth.journal");
  return { title: t("title") };
}

export default async function JournalPage({ searchParams }: PageProps<"/growth/journal">) {
  const t = await getTranslations("Growth.journal");
  const { prompt: wanted } = await searchParams;
  const prompt = typeof wanted === "string" && isPrompt(wanted) ? wanted : undefined;
  return (
    <Container width="text">
      <GrowthLink />
      <PageHeader title={t("title")} intro={t("intro")} />
      <ConsentGate next={prompt ? `/growth/journal?prompt=${prompt}` : "/growth/journal"}>
        <JournalView prompt={prompt} citations={getCitations()} />
      </ConsentGate>
    </Container>
  );
}
