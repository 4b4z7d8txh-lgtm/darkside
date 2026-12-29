import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ResultView } from "@/components/results/result-view";
import { Container } from "@/components/ui/page";
import { getCitations, getSummaries } from "@/lib/instruments/registry";
import { roundsAvailable } from "@/lib/round/form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Results");
  return { title: t("title"), robots: { index: false } };
}

export default async function ResultPage({ params }: PageProps<"/results/[resultId]">) {
  const { resultId } = await params;
  return (
    <Container width="text">
      <ResultView
        resultId={resultId}
        instruments={[...getSummaries("live"), ...getSummaries("demo")]}
        citations={getCitations()}
        rounds={roundsAvailable()}
      />
    </Container>
  );
}
