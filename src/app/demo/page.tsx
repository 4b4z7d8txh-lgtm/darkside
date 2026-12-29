import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { DemoStart } from "@/components/demo/demo-start";
import { Container } from "@/components/ui/page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Demo");
  return { title: t("title"), description: t("description") };
}

export default function DemoPage() {
  return (
    <Container width="text">
      <DemoStart />
    </Container>
  );
}
