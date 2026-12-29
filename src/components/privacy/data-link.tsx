import { useTranslations } from "next-intl";
import Link from "next/link";

export function DataLink() {
  const t = useTranslations("Privacy");
  return (
    <p className="mt-6">
      <Link href="/privacy" className="link inline-flex min-h-11 items-center">
        {t("link")}
      </Link>
    </p>
  );
}
