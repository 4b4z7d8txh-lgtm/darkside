import { useTranslations } from "next-intl";
import { LinkButton } from "@/components/ui/button";
import { Container } from "@/components/ui/page";

export default function HomePage() {
  const t = useTranslations("Home");
  return (
    <Container>
      <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">{t("title")}</h1>
      <p className="prose-measure mt-5 text-xl text-muted">{t("intro")}</p>
      <LinkButton href="/start" className="mt-8">
        {t("start")}
      </LinkButton>
    </Container>
  );
}
