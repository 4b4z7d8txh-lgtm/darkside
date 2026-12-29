"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { leaveDemo, useMode } from "@/lib/store/use-mirror";

/** On every page of the demo, on paper too, so nobody takes made-up results for real ones. */
export function DemoBanner() {
  const t = useTranslations("Demo.banner");
  const router = useRouter();
  if (useMode() !== "demo") return null;
  return (
    <section aria-label={t("label")} className="border-b border-note-line bg-note text-note-ink">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 sm:px-6 lg:px-8">
        <p className="mr-auto font-semibold">{t("text")}</p>
        <Button
          variant="secondary"
          className="print:hidden"
          onClick={() => {
            leaveDemo();
            router.push("/");
          }}
        >
          {t("leave")}
        </Button>
      </div>
    </section>
  );
}
