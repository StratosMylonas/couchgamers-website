import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { ArticleFilters } from "@/components/articles/ArticleFilters";
import { ArticleGrid } from "@/components/articles/ArticleGrid";
import { JsonLd } from "@/components/seo/JsonLd";
import { getArticles, getCategories, getCategoriesWithCounts, getTagsWithCounts } from "@/lib/content";
import { buildMetadata } from "@/lib/seo/metadata";
import { webPageJsonLd } from "@/lib/seo/jsonld";
import { buildHref, pageParam, type SearchParams } from "@/lib/params";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<SearchParams>;
}

export async function generateStaticParams() {
  return (await getCategories()).map((c) => ({ slug: c.slug }));
}

async function load(slug: string) {
  const categories = await getCategoriesWithCounts();
  return categories.find((c) => c.slug === slug) ?? null;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const category = await load(slug);
  if (!category) return {};
  const page = pageParam(sp);
  return buildMetadata({
    title: page > 1 ? `${category.title} — σελίδα ${page}` : category.title,
    description: category.description ?? `Άρθρα στην κατηγορία ${category.title} από τους CouchGamers.`,
    path: buildHref(`/articles/category/${slug}`, { page }),
    // Empty categories would be thin pages.
    noIndex: category.count === 0,
  });
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const category = await load(slug);
  if (!category) notFound();
  const page = pageParam(sp);
  const [result, categories, tags] = await Promise.all([getArticles({ category: slug, page }), getCategoriesWithCounts(), getTagsWithCounts()]);
  if (page > result.totalPages) notFound();
  const description = category.description ?? `Άρθρα στην κατηγορία ${category.title}.`;

  return (
    <>
      <PageHeader
        title={category.title}
        kicker="Κατηγορία"
        description={description}
        breadcrumbs={[
          { name: "Άρθρα", href: "/articles" },
          { name: category.title, href: `/articles/category/${slug}` },
        ]}
      >
        <ArticleFilters categories={categories} tags={tags} activeCategory={slug} />
      </PageHeader>
      <div className="container-site py-10 sm:py-14">
        <h2 className="sr-only">Άρθρα στην κατηγορία {category.title}</h2>
        <ArticleGrid
          result={result}
          hrefFor={(p) => buildHref(`/articles/category/${slug}`, { page: p })}
          emptyTitle="Δεν υπάρχουν ακόμα άρθρα σε αυτή την κατηγορία"
        />
      </div>
      <JsonLd data={webPageJsonLd({ path: `/articles/category/${slug}`, name: category.title, description, type: "CollectionPage" })} />
    </>
  );
}
