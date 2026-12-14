import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

function originOf(url: string | undefined, fallback: string) {
  try {
    return url ? new URL(url).origin : fallback;
  } catch {
    return fallback;
  }
}
const plausibleOrigin = originOf(process.env.NEXT_PUBLIC_PLAUSIBLE_SRC, "https://plausible.io");

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://www.googletagmanager.com https://challenges.cloudflare.com ${plausibleOrigin} https://embed.twitch.tv`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://cdn.sanity.io https://i.ytimg.com https://static-cdn.jtvnw.net https://www.google-analytics.com https://www.googletagmanager.com",
  "font-src 'self' data:",
  `connect-src 'self' https://*.sanity.io wss://*.sanity.io https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com ${plausibleOrigin} https://challenges.cloudflare.com`,
  "frame-src https://www.youtube-nocookie.com https://www.youtube.com https://player.twitch.tv https://www.twitch.tv https://clips.twitch.tv https://www.tiktok.com https://www.instagram.com https://challenges.cloudflare.com",
  "media-src 'self' https://cdn.sanity.io",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
];

const nextConfig: NextConfig = {
  turbopack: { root: process.cwd() },
  reactStrictMode: true,
  poweredByHeader: false,
  // Greek and English have separate root layouts, so there is no single layout for a global 404.
  experimental: { globalNotFound: true },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "cdn.sanity.io" },
      { protocol: "https", hostname: "i.ytimg.com" },
      { protocol: "https", hostname: "static-cdn.jtvnw.net" },
    ],
  },
  async headers() {
    return [
      {
        // Everything except the embedded Sanity Studio gets the strict CSP.
        source: "/((?!studio).*)",
        headers: [...securityHeaders, { key: "Content-Security-Policy", value: csp }],
      },
      {
        source: "/studio/:path*",
        headers: [...securityHeaders, { key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;
