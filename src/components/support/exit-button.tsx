"use client";

import { LogOut } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { buttonClass } from "@/components/ui/button";
import { EXIT_URL } from "@/lib/support/regions";

const PRESSES = 3;
const WITHIN_MS = 5000;

function leave() {
  // Blank the page first, because the next one can take a moment to load.
  document.documentElement.style.display = "none";
  document.title = new URL(EXIT_URL).hostname;
  // The back button then skips the page someone just left.
  window.location.replace(EXIT_URL);
}

/**
 * A quick way out for someone who might be watched. The keyboard shortcut is the one GOV.UK
 * tested: Shift three times, because Escape already means something to screen readers.
 */
export function ExitButton() {
  const t = useTranslations("Support.exit");

  useEffect(() => {
    let presses: number[] = [];
    let alone = false;
    const onKeyDown = (event: KeyboardEvent) => {
      alone = event.key === "Shift";
      if (!alone) presses = [];
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key !== "Shift" || !alone) return;
      presses = [...presses.filter((at) => event.timeStamp - at < WITHIN_MS), event.timeStamp];
      if (presses.length >= PRESSES) leave();
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("keyup", onKeyUp);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  return (
    <div className="pointer-events-none sticky top-3 z-20 mb-4 flex justify-end print:hidden">
      <a
        href={EXIT_URL}
        rel="noreferrer nofollow"
        onClick={(event) => {
          event.preventDefault();
          leave();
        }}
        className={buttonClass("danger", "pointer-events-auto shadow-md")}
      >
        <LogOut aria-hidden="true" />
        {t("action")}
      </a>
    </div>
  );
}
