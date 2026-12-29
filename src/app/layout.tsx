import type { Metadata, Viewport } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import localFont from "next/font/local";
import { connection } from "next/server";
import type { ReactNode } from "react";
import { DemoBanner } from "@/components/demo/demo-banner";
import { NoScript } from "@/components/layout/no-script";
import { PageProgress } from "@/components/layout/page-progress";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { DataNotices } from "@/components/privacy/data-notices";
import "./globals.css";

/* Atkinson Hyperlegible Next, drawn by the Braille Institute for easy reading. Served from
   this site, so no font company learns who is reading. */
const atkinson = localFont({
  src: "../../node_modules/@fontsource-variable/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-wght-normal.woff2",
  weight: "200 800",
  display: "swap",
  variable: "--font-atkinson",
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Meta");
  return {
    title: { default: t("title"), template: `%s | ${t("name")}` },
    description: t("description"),
    applicationName: t("name"),
    openGraph: { title: t("title"), description: t("description"), type: "website" },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#151d1b" },
  ],
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  // The security policy needs a fresh nonce per request, so pages are never prerendered.
  await connection();
  const [locale, t] = await Promise.all([getLocale(), getTranslations("Nav")]);
  return (
    <html lang={locale} className={atkinson.variable}>
      <body className="flex min-h-dvh flex-col font-sans">
        <NextIntlClientProvider>
          <a
            href="#main"
            className="sr-only z-50 rounded-control bg-brand px-4 py-3 font-semibold text-brand-ink focus:not-sr-only focus:absolute focus:top-3 focus:left-3"
          >
            {t("skip")}
          </a>
          <PageProgress />
          <SiteHeader />
          <DemoBanner />
          <main id="main" tabIndex={-1} className="flex-1 py-8 sm:py-12">
            <NoScript />
            <DataNotices />
            {children}
          </main>
          <SiteFooter />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
