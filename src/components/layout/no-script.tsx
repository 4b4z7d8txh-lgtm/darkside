import { useTranslations } from "next-intl";
import Link from "next/link";
import { Notice } from "@/components/ui/notice";
import { Container } from "@/components/ui/page";

/** Says why nothing happens, instead of leaving someone with buttons that do nothing. */
export function NoScript() {
  const t = useTranslations("Errors.noScript");
  return (
    <noscript>
      <Container className="mb-8">
        <Notice tone="note" title={t("title")}>
          <p>
            {t.rich("body", {
              link: (chunks) => (
                <Link href="/support" className="link">
                  {chunks}
                </Link>
              ),
            })}
          </p>
        </Notice>
      </Container>
    </noscript>
  );
}
