import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { RichText } from "@/components/content/RichText";
import { JsonLd } from "@/components/seo/JsonLd";
import { getLegalPage } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { buildMetadata } from "@/lib/seo/metadata";
import { webPageJsonLd } from "@/lib/seo/jsonld";
import { getDictionary, localePath, type Locale } from "@/lib/i18n";

export type LegalKey = "privacy-policy" | "cookie-policy" | "terms";

export async function legalMetadata(key: LegalKey, locale: Locale = "el"): Promise<Metadata> {
  const page = await getLegalPage(key, locale);
  if (!page) return {};
  return buildMetadata({ title: page.title, description: page.summary ?? page.title, path: localePath(locale, `/${key}`) });
}

export async function LegalPageView({ pageKey, locale = "el" }: { pageKey: LegalKey; locale?: Locale }) {
  const page = await getLegalPage(pageKey, locale);
  if (!page) notFound();
  const t = getDictionary(locale);
  const path = localePath(locale, `/${pageKey}`);
  return (
    <>
      <PageHeader title={page.title} description={page.summary} breadcrumbs={[{ name: page.title, href: path }]} locale={locale} />
      <div className="container-site py-10 sm:py-14">
        <div className="mx-auto max-w-[44rem]">
          {page.requiresLegalReview ? (
            <p role="note" className="mb-8 rounded-md border border-warning/40 bg-warning/10 px-4 py-3 text-sm text-fg-muted">
              {t.legal.draft}
            </p>
          ) : null}
          {page.updatedAt ? (
            <p className="mb-6 text-sm text-fg-subtle">
              {t.common.lastUpdated}: <time dateTime={page.updatedAt}>{formatDate(page.updatedAt, locale)}</time>
            </p>
          ) : null}
          <RichText value={page.body} locale={locale} />
        </div>
      </div>
      <JsonLd data={webPageJsonLd({ path, name: page.title, description: page.summary ?? page.title, locale })} />
    </>
  );
}
