import { useTranslations } from "next-intl";
import { LinkButton } from "@/components/ui/button";
import { Container, PageHeader } from "@/components/ui/page";

export default function NotFound() {
  const t = useTranslations("Errors.notFound");
  return (
    <Container width="text">
      <PageHeader title={t("title")} intro={t("body")} />
      <LinkButton href="/">{t("action")}</LinkButton>
    </Container>
  );
}
