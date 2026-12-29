"use client";

import { useTranslations } from "next-intl";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

/** Most pages arrive sooner than this, and then nothing needs to be shown. */
const PATIENCE_MS = 300;
/** A page that takes longer than this isn't coming. */
const LIMIT_MS = 20_000;

/** Whether a click opens another page of this site in this tab. */
function opensPage(event: MouseEvent): boolean {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return false;
  }
  const link = event.target instanceof Element ? event.target.closest("a") : null;
  return (
    link !== null &&
    !link.target &&
    !link.hasAttribute("download") &&
    link.origin === location.origin &&
    link.pathname + link.search !== location.pathname + location.search
  );
}

/** A line along the top edge while the next page is on its way. */
export function PageProgress() {
  const t = useTranslations("Common");
  const here = `${usePathname()}?${useSearchParams()}`;
  /** The page someone is waiting to leave. */
  const [leaving, setLeaving] = useState<string | null>(null);
  if (leaving !== null && leaving !== here) setLeaving(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onClick = (event: MouseEvent) => {
      if (!opensPage(event)) return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        setLeaving(here);
        timer = setTimeout(() => setLeaving(null), LIMIT_MS);
      }, PATIENCE_MS);
    };
    document.addEventListener("click", onClick);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("click", onClick);
    };
  }, [here]);

  return (
    <div role="status" className="print:hidden">
      {leaving === here ? (
        <>
          <span className="sr-only">{t("loading")}</span>
          <span
            aria-hidden="true"
            className="fixed inset-x-0 top-0 z-50 h-1 origin-left animate-approach bg-brand forced-color-adjust-none"
          />
        </>
      ) : null}
    </div>
  );
}
