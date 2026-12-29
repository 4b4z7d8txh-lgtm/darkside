import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { RateView } from "@/components/rate/rate-view";
import { ExitButton } from "@/components/support/exit-button";
import { Container } from "@/components/ui/page";
import { getObserverForm } from "@/lib/round/form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Rate");
  return { title: t("title"), description: t("description"), robots: { index: false } };
}

/** For people who were sent a link. The key sits behind the “#”, which browsers never send. */
export default function RatePage() {
  return (
    <Container width="text">
      <ExitButton />
      <RateView form={getObserverForm()} />
    </Container>
  );
}
