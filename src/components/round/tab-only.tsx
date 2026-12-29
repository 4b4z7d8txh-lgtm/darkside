import { useTranslations } from "next-intl";
import Link from "next/link";
import { Notice } from "@/components/ui/notice";

/** The only key to a round sits in this browser. In tab mode it goes when the tab closes. */
export function TabOnly() {
  const t = useTranslations("Round.start");
  return (
    <Notice className="mt-4">
      <p>
        {t.rich("tabOnly", {
          link: (chunks) => (
            <Link href="/privacy#yours" className="link">
              {chunks}
            </Link>
          ),
        })}
      </p>
    </Notice>
  );
}
