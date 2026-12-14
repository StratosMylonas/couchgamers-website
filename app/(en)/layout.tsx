import { SiteShell } from "@/components/layout/SiteShell";
import { commissioner, literata } from "@/lib/fonts";
import { rootMetadata, rootViewport } from "@/lib/seo/root";
import "@/styles/globals.css";

export const metadata = rootMetadata("en");
export const viewport = rootViewport;

/** The header's LIVE indicator must not go stale for long, so static pages regenerate at most every minute. */
export const revalidate = 60;

export default function EnglishRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${commissioner.variable} ${literata.variable}`} suppressHydrationWarning>
      <body className="bg-bg text-fg antialiased" suppressHydrationWarning>
        <SiteShell locale="en">{children}</SiteShell>
      </body>
    </html>
  );
}
