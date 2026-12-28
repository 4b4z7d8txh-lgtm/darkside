import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Questionnaires and support contacts are read from disk when a page is rendered.
  outputFileTracingIncludes: { "/*": ["./data/**/*"] },
  serverExternalPackages: ["better-sqlite3"],
};

export default withNextIntl(nextConfig);
