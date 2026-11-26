import type { SocialLink } from "@/types/content";

function normalizeUrl(url: string | undefined): string {
  const value = url?.trim() || "https://couchgamers.gr";
  return value.replace(/\/+$/, "");
}

export const SITE_URL = normalizeUrl(
  process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : undefined),
);

export const SITE_NAME = "CouchGamersGR";
export const SITE_LOCALE = "el_GR";
export const SITE_LANG = "el";
export const TIME_ZONE = "Europe/Athens";

/** Official channels. Overridable from Sanity → Social Links. */
export const DEFAULT_SOCIALS: SocialLink[] = [
  { platform: "youtube", url: "https://www.youtube.com/@couchgamersgr", handle: "@couchgamersgr" },
  { platform: "twitch", url: "https://www.twitch.tv/couchgamersgr", handle: "couchgamersgr" },
  { platform: "instagram", url: "https://www.instagram.com/couchgamersgr/", handle: "@couchgamersgr" },
  { platform: "tiktok", url: "https://www.tiktok.com/@couchgamers", handle: "@couchgamers" },
  { platform: "facebook", url: "https://www.facebook.com/couchgamersgr", handle: "couchgamersgr" },
  { platform: "discord", url: "https://discord.gg/ky8UzYzPHV", handle: "CouchGamers Discord" },
];

export const DEFAULT_EMAIL = "couchgamersgr@gmail.com";
export const DEFAULT_TWITCH_CHANNEL = "couchgamersgr";

export const LOGOS = {
  wordmark: { src: "/brand/logo-wordmark.png", width: 720, height: 269 },
  duo: { src: "/brand/logo-duo.png", width: 957, height: 953 },
  badge: { src: "/brand/logo-badge.png", width: 512, height: 512 },
} as const;

export const DEFAULT_OG_IMAGE = { url: "/og-default.jpg", width: 1200, height: 630 };
export const DEFAULT_MEDIA_KIT_URL = "/media-kit/couchgamers-media-kit.pdf";

export const MAIN_NAV = [
  { href: "/articles", label: "Άρθρα" },
  { href: "/reviews", label: "Reviews" },
  { href: "/videos", label: "Videos" },
  { href: "/live", label: "Live" },
  { href: "/about", label: "Η ομάδα" },
  { href: "/partnerships", label: "Συνεργασίες" },
] as const;

export const FOOTER_NAV = {
  content: [
    { href: "/articles", label: "Άρθρα" },
    { href: "/reviews", label: "Reviews" },
    { href: "/videos", label: "Videos" },
    { href: "/live", label: "Livestreams" },
  ],
  brand: [
    { href: "/about", label: "Ποιοι είμαστε" },
    { href: "/partnerships", label: "Συνεργασίες" },
    { href: "/contact", label: "Επικοινωνία" },
    { href: "/feed.xml", label: "RSS" },
  ],
  legal: [
    { href: "/privacy-policy", label: "Πολιτική απορρήτου" },
    { href: "/cookie-policy", label: "Πολιτική cookies" },
    { href: "/terms", label: "Όροι χρήσης" },
  ],
} as const;

export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
