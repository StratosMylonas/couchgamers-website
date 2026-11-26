import Script from "next/script";
import { draftMode } from "next/headers";
import { VisualEditing } from "next-sanity/visual-editing";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Analytics } from "@/components/analytics/Analytics";
import { JsonLd } from "@/components/seo/JsonLd";
import { DraftModeBanner } from "@/components/layout/DraftModeBanner";
import { getAuthors, getSettings } from "@/lib/content";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo/jsonld";
import { GA_MEASUREMENT_ID, PLAUSIBLE_DOMAIN, PLAUSIBLE_SRC, isAnalyticsConfigured } from "@/lib/analytics";

/** The header's LIVE indicator must not go stale for long, so static pages regenerate at most every minute. */
export const revalidate = 60;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, authors, draft] = await Promise.all([getSettings(), getAuthors(), draftMode()]);

  return (
    <>
      {draft.isEnabled ? <DraftModeBanner /> : null}
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer />
      <JsonLd data={[organizationJsonLd(settings.socials, settings.businessEmail, authors), websiteJsonLd(settings.description)]} />
      {isAnalyticsConfigured ? <Analytics measurementId={GA_MEASUREMENT_ID} /> : null}
      {PLAUSIBLE_DOMAIN ? <Script defer data-domain={PLAUSIBLE_DOMAIN} src={PLAUSIBLE_SRC} strategy="afterInteractive" /> : null}
      {draft.isEnabled ? <VisualEditing /> : null}
    </>
  );
}
