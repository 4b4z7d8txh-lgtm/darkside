import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { YourData } from "@/components/privacy/your-data";
import { Container, PageHeader } from "@/components/ui/page";
import { getEnv } from "@/lib/env";

const SAVED = ["answers", "scores", "writing", "settings", "words"] as const;
const ICO = "https://ico.org.uk/make-a-complaint/";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Privacy");
  return { title: t("title"), description: t("intro") };
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="mb-3 text-2xl font-bold">
        {title}
      </h2>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

export default async function PrivacyPage() {
  const t = await getTranslations("Privacy");
  const { OPERATOR_NAME: name, OPERATOR_EMAIL: email } = getEnv();
  return (
    <Container width="text">
      <PageHeader title={t("title")} intro={t("intro")} />
      <div className="space-y-12">
        <YourData />

        <Section id="saved" title={t("saved.title")}>
          <dl className="divide-y divide-line border-y border-line">
            {SAVED.map((item) => (
              <div key={item} className="py-4 sm:grid sm:grid-cols-[1fr_1.4fr] sm:gap-6">
                <dt className="font-bold">{t(`saved.${item}.what`)}</dt>
                <dd className="mt-1 sm:mt-0">{t(`saved.${item}.long`)}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section id="others" title={t("others.title")}>
          <p>{t("others.body")}</p>
        </Section>

        <Section id="server" title={t("server.title")}>
          <p>{t("server.sees")}</p>
          <p>{t("server.never")}</p>
        </Section>

        <Section id="rights" title={t("rights.title")}>
          <p>{t("rights.basis")}</p>
          <p>{t("rights.list")}</p>
          <p>
            {t.rich("rights.complain", {
              link: (chunks) => (
                <a href={ICO} className="link">
                  {chunks}
                </a>
              ),
            })}
          </p>
        </Section>

        <Section id="operator" title={t("operator.title")}>
          {name ? <p>{t("operator.name", { name })}</p> : <p>{t("operator.unknown")}</p>}
          {email ? (
            <p>
              <a href={`mailto:${email}`} className="link">
                {email}
              </a>
            </p>
          ) : null}
        </Section>
      </div>
    </Container>
  );
}
