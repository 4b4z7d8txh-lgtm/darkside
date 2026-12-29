"use client";

import { useTranslations } from "next-intl";
import Link from "next/link";
import { useMirror } from "@/lib/store/use-mirror";

/** The way to download and delete, with a warning where the browser may do the deleting. */
export function DataLink() {
  const t = useTranslations("Privacy");
  const mirror = useMirror();
  return (
    <div className="mt-6">
      {mirror.ready && mirror.snapshot.persistence === "device" ? (
        <p className="prose-measure text-muted">{t("yours.keep.clears")}</p>
      ) : null}
      <Link href="/privacy" className="link inline-flex min-h-11 items-center">
        {t("link")}
      </Link>
    </div>
  );
}
