import type { Metadata, Viewport } from "next";
import { commissioner, literata } from "@/lib/fonts";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "@/styles/globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — Gaming, ψυχαγωγία & gaming culture`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Οι CouchGamers είναι ελληνικό gaming creator duo: videos, livestreams στο Twitch, reviews και άρθρα για την ιστορία και τη βιομηχανία του gaming.",
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  formatDetection: { telephone: false, email: false, address: false },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
  },
  alternates: {
    types: { "application/rss+xml": [{ url: "/feed.xml", title: `${SITE_NAME} — Άρθρα & Reviews` }] },
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0809",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="el" className={`${commissioner.variable} ${literata.variable}`}>
      <body className="bg-bg text-fg antialiased">{children}</body>
    </html>
  );
}
