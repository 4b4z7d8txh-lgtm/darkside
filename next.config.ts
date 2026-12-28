import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // A link to a page that doesn't exist is a type error.
  typedRoutes: true,
  // Questionnaires and support contacts are read from disk when a page is rendered.
  outputFileTracingIncludes: { "/*": ["./data/**/*"] },
  serverExternalPackages: ["better-sqlite3"],
  // Don't let `next dev` write instruction files into the repository.
  agentRules: false,
  experimental: { agentUpgrade: false },
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        // Results and 360° links must not leak to other sites through the referrer.
        { key: "Referrer-Policy", value: "no-referrer" },
        {
          key: "Permissions-Policy",
          value: "camera=(), microphone=(), geolocation=()",
        },
        { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
      ],
    },
  ],
};

export default withNextIntl(nextConfig);
