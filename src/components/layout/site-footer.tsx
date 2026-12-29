import type { Route } from "next";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { Container } from "@/components/ui/page";
import { roundsAvailable } from "@/lib/round/form";

const ROUND = { href: "/360", label: "round" } as const;
const LINKS = [
  { href: "/methods", label: "methods" },
  { href: "/start", label: "terms" },
  { href: "/privacy", label: "privacy" },
  { href: "/support", label: "support" },
  { href: "/professional-help", label: "professionalHelp" },
] as const satisfies { href: Route; label: string }[];

export function SiteFooter() {
  const t = useTranslations("Footer");
  return (
    <footer className="mt-16 border-t border-line bg-surface print:hidden">
      <Container className="space-y-4 py-8">
        <p className="prose-measure text-muted">{t("statement")}</p>
        <nav aria-label={t("label")}>
          <ul className="flex flex-wrap gap-x-6 gap-y-1">
            {[...(roundsAvailable() ? [ROUND] : []), ...LINKS].map((item) => (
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
