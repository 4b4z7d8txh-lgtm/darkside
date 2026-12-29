import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { ConsentForm } from "@/components/consent/consent-form";
import { Container, PageHeader } from "@/components/ui/page";
import { safeNext } from "@/lib/next-path";

const POINTS = ["notDiagnosis", "limits", "content", "aboutYou"] as const;
const LINKED = { data: "/privacy", support: "/support" } as const;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Start");
  return { title: t("title") };
}

function Terms() {
  const t = useTranslations("Start");
  return (
    <>
      <PageHeader title={t("title")} intro={t("intro")} />
      <dl className="mb-10 divide-y divide-line border-y border-line">
        {POINTS.map((point) => (
          <div key={point} className="py-5">
            <dt className="text-lg font-bold">{t(`points.${point}.title`)}</dt>
            <dd className="mt-1">{t(`points.${point}.body`)}</dd>
          </div>
        ))}
        {(["data", "support"] as const).map((point) => (
          <div key={point} className="py-5">
            <dt className="text-lg font-bold">{t(`points.${point}.title`)}</dt>
            <dd className="mt-1">
              {t.rich(`points.${point}.body`, {
                link: (chunks) => (
                  <Link href={LINKED[point]} className="link">
                    {chunks}
                  </Link>
                ),
              })}
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}

export default async function StartPage({ searchParams }: PageProps<"/start">) {
  const { next } = await searchParams;
  return (
    <Container width="text">
      <Terms />
      <ConsentForm next={safeNext(next)} />
    </Container>
  );
}
