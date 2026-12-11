import type { NextConfig } from "next";

/**
 * Baseline security headers (brief §11). A nonce-based CSP lands in Phase 8
 * once third parties (Sanity, Mux, Cal.com, PostHog, Turnstile) are known.
 */
const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    // mic: Signal voice mode (§6.1). accelerometer/gyroscope: hero tilt (§5.1).
    value:
      "camera=(), geolocation=(), payment=(), usb=(), microphone=(self), accelerometer=(self), gyroscope=(self)",
  },
];

/**
 * Content Security Policy (brief §11), production only (dev needs eval for HMR).
 * 'unsafe-inline' scripts are required for statically rendered pages (a nonce would make every
 * page dynamic); everything else is locked to the services the site actually uses.
 */
const isProd = process.env.NODE_ENV === "production";
const siteCsp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://*.posthog.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://cdn.sanity.io https://image.mux.com",
  "media-src 'self' blob: https://stream.mux.com",
  "font-src 'self' data:",
  "connect-src 'self' https://*.posthog.com https://challenges.cloudflare.com https://vitals.vercel-insights.com",
  "frame-src https://challenges.cloudflare.com https://cal.com https://app.cal.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  "upgrade-insecure-requests",
].join("; ");
const studioCsp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.sanity.io https://cdn.sanity.io https://lh3.googleusercontent.com https://avatars.githubusercontent.com",
  "connect-src 'self' https://*.sanity.io wss://*.sanity.io https://*.sanity.work",
  "font-src 'self' data:",
  "frame-src 'self' https://*.sanity.io",
  "worker-src 'self' blob:",
  "frame-ancestors 'self'",
].join("; ");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // ~21KB of Tailwind CSS inlined in <head>: removes the render-blocking stylesheet round trip
  // for first-time mobile visitors (FCP/LCP). Experimental in Next 16; revisit if CSS grows a lot.
  experimental: { inlineCss: true },
  // Dev only: let phones on the local Wi-Fi load the dev server (OS-posture testing).
  allowedDevOrigins: ["192.168.*.*"],
  images: {
    formats: ["image/avif", "image/webp"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [
      { source: "/index.html", destination: "/", statusCode: 301 },
      { source: "/about.html", destination: "/studio", statusCode: 301 },
      { source: "/work.html", destination: "/work", statusCode: 301 },
      { source: "/project-1.html", destination: "/services/brand", statusCode: 301 },
      { source: "/project-2.html", destination: "/services/digital", statusCode: 301 },
      { source: "/project.html", destination: "/services/growth", statusCode: 301 },
      { source: "/project-4.html", destination: "/services/growth", statusCode: 301 },
      { source: "/contact.html", destination: "/contact", statusCode: 301 },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/brand/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }],
      },
      ...(isProd
        ? [
            {
              source: "/((?!studio-admin).*)",
              headers: [{ key: "Content-Security-Policy", value: siteCsp }],
            },
            {
              source: "/studio-admin/:path*",
              headers: [{ key: "Content-Security-Policy", value: studioCsp }],
            },
          ]
        : []),
    ];
  },
};

export default nextConfig;
