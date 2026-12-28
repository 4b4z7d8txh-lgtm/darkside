import type { Route } from "next";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { Container } from "@/components/ui/page";

const LINKS = [
  { href: "/methods", label: "methods" },
  { href: "/start", label: "terms" },
  { href: "/support", label: "support" },
] as const satisfies { href: Route; label: string }[];

export function SiteFooter() {
  const t = useTranslations("Footer");
  return (
    <footer className="mt-16 border-t border-line bg-surface print:hidden">
      <Container className="grid gap-6 py-8 md:grid-cols-[1fr_auto] md:items-start">
        <p className="prose-measure text-muted">{t("statement")}</p>
        <nav aria-label={t("label")}>
          <ul className="flex flex-wrap gap-x-6 gap-y-1">
            {LINKS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="link flex min-h-11 items-center">
                  {t(item.label)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </footer>
  );
}
