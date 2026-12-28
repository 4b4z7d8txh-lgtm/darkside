import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { FindingList } from "@/components/results/findings";
import { LinkButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { Container, PageHeader } from "@/components/ui/page";
import { getCitations } from "@/lib/instruments/registry";

const REASONS = ["low", "hurting", "afraid", "hurt", "pattern", "coping", "past", "worse"] as const;
const CAN = ["know", "cause", "safe", "adapt"] as const;
const TALKING_THERAPIES =
  "https://www.nhs.uk/nhs-services/mental-health-services/find-nhs-talking-therapies-for-anxiety-and-depression/";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("ProfessionalHelp");
  return { title: t("title"), description: t("intro") };
}

export default async function ProfessionalHelpPage() {
  const t = await getTranslations("ProfessionalHelp");
  return (
    <Container width="text">
      <PageHeader title={t("title")} intro={t("intro")} />
      <div className="space-y-12">
        <Notice tone="care" title={t("urgent.title")}>
          <p>{t("urgent.body")}</p>
          <LinkButton href="/support" variant="secondary" className="mt-4">
            {t("urgent.action")}
          </LinkButton>
        </Notice>

        <section aria-labelledby="reasons">
          <h2 id="reasons" className="text-2xl font-bold">
            {t("reasons.title")}
          </h2>
          <p className="mt-1 mb-4">{t("reasons.intro")}</p>
          <ul className="list-disc space-y-2 pl-5">
            {REASONS.map((reason) => (
              <li key={reason}>{t(`reasons.list.${reason}`)}</li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="where">
          <h2 id="where" className="mb-4 text-2xl font-bold">
            {t("where.title")}
          </h2>
          <dl className="space-y-4">
            <div>
              <dt className="text-lg font-bold">{t("where.gp")}</dt>
              <dd>{t("where.gpBody")}</dd>
            </div>
            <div>
              <dt className="text-lg font-bold">{t("where.talking")}</dt>
              <dd>
                {t.rich("where.talkingBody", {
                  link: (chunks) => (
                    <a href={TALKING_THERAPIES} className="link">
                      {chunks}
                    </a>
                  ),
                })}
              </dd>
            </div>
            <div>
              <dt className="text-lg font-bold">{t("where.elsewhere")}</dt>
              <dd>{t("where.elsewhereBody")}</dd>
            </div>
          </dl>
        </section>

        <section aria-labelledby="say">
          <h2 id="say" className="text-2xl font-bold">
            {t("say.title")}
          </h2>
          <p className="mt-1 mb-4">{t("say.body")}</p>
          <Card>
            <p className="text-lg">{t("say.example")}</p>
          </Card>
          <p className="mt-4">{t("say.results")}</p>
        </section>

        <section aria-labelledby="can">
          <h2 id="can" className="mb-3 text-2xl font-bold">
            {t("can.title")}
          </h2>
          <ul className="list-disc space-y-2 pl-5">
            {CAN.map((item) => (
              <li key={item}>{t(`can.list.${item}`)}</li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="change">
          <h2 id="change" className="mb-3 text-2xl font-bold">
            {t("change.title")}
          </h2>
          <FindingList
            findings={[{ text: t("change.finding"), source: "roberts-2017" }]}
            citations={getCitations()}
          />
        </section>
      </div>
    </Container>
  );
}
