import type { Route } from "next";
import { useTranslations } from "next-intl";
import Link from "next/link";
import type { ReactNode } from "react";

/** The way back up, above the title of every page inside the growth program. */
export function GrowthLink({ href = "/growth", children }: { href?: Route; children?: ReactNode }) {
  const t = useTranslations("Growth");
  return (
    <p className="mb-2">
      <Link href={href} className="link inline-flex min-h-11 items-center">
        {children ?? t("title")}
      </Link>
    </p>
  );
}
