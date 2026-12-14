import type { Metadata, Viewport } from "next";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { getDictionary, type Locale } from "@/lib/i18n";

/** Site-wide defaults for a root layout; each page refines title, description and alternates. */
export function rootMetadata(locale: Locale): Metadata {
  const t = getDictionary(locale);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t.meta.title, template: `%s | ${SITE_NAME}` },
    description: t.meta.description,
    applicationName: SITE_NAME,
    authors: [{ name: SITE_NAME, url: SITE_URL }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    formatDetection: { telephone: false, email: false, address: false },
    verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined },
    alternates: { types: { "application/rss+xml": [{ url: "/feed.xml", title: t.meta.rss }] } },
  };
}

export const rootViewport: Viewport = {
  themeColor: "#0b0809",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};
