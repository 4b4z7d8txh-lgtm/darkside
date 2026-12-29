import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ExitButton } from "@/components/support/exit-button";
import { SupportView } from "@/components/support/support-view";
import { Container, PageHeader } from "@/components/ui/page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Support");
  return { title: t("title"), description: t("intro") };
}

export default async function SupportPage() {
  const t = await getTranslations("Support");
  return (
    <Container width="text">
      <ExitButton />
      <PageHeader title={t("title")} intro={t("intro")}>
        <p className="prose-measure mt-3">{t("exit.hint")}</p>
      </PageHeader>
      <SupportView />
    </Container>
  );
}
