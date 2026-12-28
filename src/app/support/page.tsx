import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Container, PageHeader } from "@/components/ui/page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Support");
  return { title: t("title") };
}

export default async function SupportPage() {
  const t = await getTranslations("Support");
  return (
    <Container width="text">
      <PageHeader title={t("title")} intro={t("intro")} />
      <ul className="space-y-4">
        <li className="text-lg">
          <a className="link font-bold" href="tel:116123">
            {t("samaritans")}
          </a>
        </li>
        <li className="text-lg">
          <a className="link font-bold" href="tel:111">
            {t("nhs")}
          </a>
        </li>
      </ul>
    </Container>
  );
}
