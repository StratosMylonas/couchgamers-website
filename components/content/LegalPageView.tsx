import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { RichText } from "@/components/content/RichText";
import { JsonLd } from "@/components/seo/JsonLd";
import { getLegalPage } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { buildMetadata } from "@/lib/seo/metadata";
import { webPageJsonLd } from "@/lib/seo/jsonld";

export type LegalKey = "privacy-policy" | "cookie-policy" | "terms";

export async function legalMetadata(key: LegalKey): Promise<Metadata> {
  const page = await getLegalPage(key);
  if (!page) return {};
  return buildMetadata({ title: page.title, description: page.summary ?? page.title, path: `/${key}` });
}

export async function LegalPageView({ pageKey }: { pageKey: LegalKey }) {
  const page = await getLegalPage(pageKey);
  if (!page) notFound();
  return (
    <>
      <PageHeader title={page.title} description={page.summary} breadcrumbs={[{ name: page.title, href: `/${pageKey}` }]} />
      <div className="container-site py-10 sm:py-14">
        <div className="mx-auto max-w-[44rem]">
          {page.requiresLegalReview ? (
            <p role="note" className="mb-8 rounded-md border border-warning/40 bg-warning/10 px-4 py-3 text-sm text-fg-muted">
              Το κείμενο αυτό είναι προσχέδιο και βρίσκεται υπό νομικό έλεγχο. Για οποιαδήποτε απορία επικοινώνησε μαζί μας.
            </p>
          ) : null}
          {page.updatedAt ? (
            <p className="mb-6 text-sm text-fg-subtle">
              Τελευταία ενημέρωση: <time dateTime={page.updatedAt}>{formatDate(page.updatedAt)}</time>
            </p>
          ) : null}
          <RichText value={page.body} />
        </div>
      </div>
      <JsonLd data={webPageJsonLd({ path: `/${pageKey}`, name: page.title, description: page.summary ?? page.title })} />
    </>
  );
}
