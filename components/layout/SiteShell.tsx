import Script from "next/script";
import { draftMode } from "next/headers";
import { VisualEditing } from "next-sanity/visual-editing";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Analytics } from "@/components/analytics/Analytics";
import { JsonLd } from "@/components/seo/JsonLd";
import { DraftModeBanner } from "@/components/layout/DraftModeBanner";
import { getAuthors, getSettings } from "@/lib/content";
import { getDictionary, type Locale } from "@/lib/i18n";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo/jsonld";
import { GA_MEASUREMENT_ID, PLAUSIBLE_DOMAIN, PLAUSIBLE_SRC, isAnalyticsConfigured } from "@/lib/analytics";

/** Header, footer, structured data, consent-gated analytics and draft tools around every public page. */
export async function SiteShell({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const [settings, authors, draft] = await Promise.all([getSettings(locale), getAuthors(), draftMode()]);
  const t = getDictionary(locale);

  return (
    <>
      {draft.isEnabled ? <DraftModeBanner /> : null}
      <Header locale={locale} />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer locale={locale} />
      <JsonLd data={[organizationJsonLd(settings.socials, settings.businessEmail, authors), websiteJsonLd(settings.description, locale)]} />
      {isAnalyticsConfigured ? <Analytics measurementId={GA_MEASUREMENT_ID} t={t.consent} /> : null}
      {PLAUSIBLE_DOMAIN ? <Script defer data-domain={PLAUSIBLE_DOMAIN} src={PLAUSIBLE_SRC} strategy="afterInteractive" /> : null}
      {draft.isEnabled ? <VisualEditing /> : null}
    </>
  );
}
