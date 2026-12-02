import type { NextConfig } from "next";

/** Where the retail API runs (product photos are served from it). */
const apiUrl = process.env.API_URL ? new URL(process.env.API_URL) : null;

/** The live site runs on HTTPS; local copies (http://localhost) must not be pushed to HTTPS. */
const https = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.retail.pkapparel.com").startsWith("https://");

/** Google Analytics 4 (owner decision 2026-12-02), when its measurement ID is set: its addresses join the policy. */
const analytics = /^G-[A-Z0-9]+$/.test(process.env.NEXT_PUBLIC_GA_ID ?? "");
const gaScripts = analytics ? " https://www.googletagmanager.com" : "";
const gaConnect = analytics ? " https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com" : "";
const gaImages = analytics ? " https://*.google-analytics.com https://*.googletagmanager.com" : "";

/*
 * Content-Security-Policy without per-request nonces, so pages stay static (see the Next.js CSP guide).
 * Everything the site loads comes from its own domain (fonts are self-hosted and product photos go through /uploads),
 * except Google Analytics when it is set up. Adding a third-party script, font, frame or payment page means adding it here.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}${gaScripts}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' blob: data:${gaImages}`,
  "font-src 'self'",
  `connect-src 'self'${gaConnect}`,
  "media-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(https ? ["upgrade-insecure-requests"] : []),
].join("; ");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,

  experimental: {
    // Photos are uploaded through a server action (the API takes up to 10 MB; the admin allows 9 MB).
    serverActions: { bodySizeLimit: "10mb" },
  },

  async rewrites() {
    return {
      // Product photos live in the API's public/uploads. Serving them through this domain keeps image addresses on
      // www.retail.pkapparel.com. Before the pages, so the [department] page never answers these addresses.
      beforeFiles: apiUrl ? [{ source: "/uploads/:path*", destination: `${apiUrl.origin}/uploads/:path*` }] : [],
      afterFiles: [],
      fallback: [],
    };
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          // One year, for this subdomain only.
          ...(https ? [{ key: "Strict-Transport-Security", value: "max-age=31536000" }] : []),
        ],
      },
    ];
  },

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
