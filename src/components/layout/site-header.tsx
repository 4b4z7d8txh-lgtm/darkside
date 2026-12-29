"use client";

import { LifeBuoy, Menu, X } from "lucide-react";
import type { Route } from "next";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { LogoMark } from "./logo";
import { NAV_ITEMS } from "./nav-items";

function isCurrent(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const t = useTranslations("Nav");
  const pathname = usePathname();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  // The menu belongs to the page it was opened on, so following a link closes it.
  const open = openOn === pathname;

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpenOn(null);
      toggle.current?.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const link = (href: Route, label: string, className: string) => (
    <Link
      key={href}
      href={href}
      aria-current={isCurrent(pathname, href) ? "page" : undefined}
      className={cn(
        "flex min-h-11 items-center rounded-control font-medium transition-colors hover:bg-brand-soft aria-[current=page]:text-brand aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8",
        className,
      )}
    >
      {label}
    </Link>
  );

  return (
    <header className="border-b border-line bg-surface print:hidden">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-2.5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="mr-auto flex min-h-11 items-center gap-2 rounded-control pr-2 text-xl font-bold tracking-tight"
        >
          <LogoMark className="size-7 text-brand" />
          {t("brand")}
        </Link>

        <nav aria-label={t("mainLabel")} className="hidden md:block">
          <ul className="flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>{link(item.href, t(item.label), "px-2 lg:px-3")}</li>
            ))}
          </ul>
        </nav>

        <Link
          href="/support"
          className="flex min-h-11 items-center gap-2 rounded-control border border-control px-3 font-semibold whitespace-nowrap transition-colors hover:border-ink hover:bg-sunken md:ml-2"
        >
          <LifeBuoy className="size-5 max-[22rem]:hidden" aria-hidden="true" />
          {t("support")}
        </Link>

        <button
          ref={toggle}
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpenOn(open ? null : pathname)}
          className="flex min-h-11 min-w-11 items-center justify-center rounded-control border border-control px-2 transition-colors hover:border-ink hover:bg-sunken md:hidden"
        >
          {open ? (
            <X className="size-6" aria-hidden="true" />
          ) : (
            <Menu className="size-6" aria-hidden="true" />
          )}
          <span className="sr-only">{open ? t("closeMenu") : t("openMenu")}</span>
        </button>
      </div>

      <nav
        id="mobile-menu"
        aria-label={t("mainLabel")}
        hidden={!open}
        className="border-t border-line px-4 py-3 md:hidden"
      >
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => (
            <li key={item.href}>{link(item.href, t(item.label), "px-3 text-lg")}</li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
