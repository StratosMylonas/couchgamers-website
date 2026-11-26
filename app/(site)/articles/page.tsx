import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { ArticleCard } from "@/components/cards/ArticleCard";
import { ArticleFilters } from "@/components/articles/ArticleFilters";
import { ArticleGrid } from "@/components/articles/ArticleGrid";
import { JsonLd } from "@/components/seo/JsonLd";
import { getArticles, getCategoriesWithCounts, getFeaturedArticle, getTagsWithCounts } from "@/lib/content";
import { buildMetadata } from "@/lib/seo/metadata";
import { webPageJsonLd } from "@/lib/seo/jsonld";
import { buildHref, pageParam, param, type SearchParams } from "@/lib/params";

const DESCRIPTION =
  "Άρθρα των CouchGamers για την ιστορία του gaming, τη βιομηχανία, την τεχνολογία και την pop culture — με άποψη και χωρίς clickbait.";

export async function generateMetadata({ searchParams }: { searchParams: Promise<SearchParams> }): Promise<Metadata> {
  const sp = await searchParams;
  const q = param(sp, "q");
  const page = pageParam(sp);
  return buildMetadata({
    title: q ? `Αναζήτηση: ${q}` : page > 1 ? `Άρθρα — σελίδα ${page}` : "Άρθρα",
    description: DESCRIPTION,
    path: q ? "/articles" : buildHref("/articles", { page }),
    noIndex: Boolean(q),
  });
}

export default async function ArticlesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const q = param(sp, "q");
  const page = pageParam(sp);
  const showFeatured = !q && page === 1;

  const [featured, categories, tags] = await Promise.all([getFeaturedArticle(), getCategoriesWithCounts(), getTagsWithCounts()]);
  const result = await getArticles({ q, page, excludeIds: showFeatured && featured ? [featured.id] : undefined });
  if (page > result.totalPages) notFound();

  return (
    <>
      <PageHeader title="Άρθρα" kicker="Editorial" description={DESCRIPTION} breadcrumbs={[{ name: "Άρθρα", href: "/articles" }]}>
        <ArticleFilters categories={categories} tags={tags} query={q} />
      </PageHeader>

      <div className="container-site py-10 sm:py-14">
        {showFeatured && featured ? (
          <section aria-label="Προβεβλημένο άρθρο" className="mb-14">
            <ArticleCard article={featured} variant="lead" priority headingLevel="h2" />
          </section>
        ) : null}

        {q ? (
          <p className="mb-8 text-fg-muted" role="status">
            {result.total} {result.total === 1 ? "αποτέλεσμα" : "αποτελέσματα"} για «<strong className="text-fg">{q}</strong>»
          </p>
        ) : null}

        <h2 className="sr-only">{q ? "Αποτελέσματα αναζήτησης" : "Όλα τα άρθρα"}</h2>
        <ArticleGrid
          result={result}
          hrefFor={(p) => buildHref("/articles", { q, page: p })}
          emptyTitle={q ? "Δεν βρήκαμε κάτι" : "Δεν υπάρχουν ακόμα άρθρα"}
          emptyDescription={q ? "Δοκίμασε μια διαφορετική λέξη ή διάλεξε κατηγορία." : undefined}
        />
      </div>
      <JsonLd data={webPageJsonLd({ path: "/articles", name: "Άρθρα", description: DESCRIPTION, type: "CollectionPage" })} />
    </>
  );
}
