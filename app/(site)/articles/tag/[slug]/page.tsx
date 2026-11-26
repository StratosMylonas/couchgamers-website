import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { ArticleFilters } from "@/components/articles/ArticleFilters";
import { ArticleGrid } from "@/components/articles/ArticleGrid";
import { getArticles, getCategoriesWithCounts, getTag, getTags, getTagsWithCounts } from "@/lib/content";
import { buildMetadata } from "@/lib/seo/metadata";
import { buildHref, pageParam, type SearchParams } from "@/lib/params";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<SearchParams>;
}

/** Tag pages stay out of the index until they gather enough articles to be useful. */
const MIN_INDEXABLE = 3;

export async function generateStaticParams() {
  return (await getTags()).map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const tag = await getTag(slug);
  if (!tag) return {};
  const page = pageParam(sp);
  const { total } = await getArticles({ tag: slug, pageSize: 1 });
  return buildMetadata({
    title: `#${tag.title}${page > 1 ? ` — σελίδα ${page}` : ""}`,
    description: `Όλα τα άρθρα των CouchGamers με θέμα ${tag.title}.`,
    path: buildHref(`/articles/tag/${slug}`, { page }),
    noIndex: total < MIN_INDEXABLE,
  });
}

export default async function TagPage({ params, searchParams }: Props) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const tag = await getTag(slug);
  if (!tag) notFound();
  const page = pageParam(sp);
  const [result, categories, tags] = await Promise.all([getArticles({ tag: slug, page }), getCategoriesWithCounts(), getTagsWithCounts()]);
  if (page > result.totalPages) notFound();

  return (
    <>
      <PageHeader
        title={`#${tag.title}`}
        kicker="Tag"
        description={`${result.total} ${result.total === 1 ? "άρθρο" : "άρθρα"} με θέμα ${tag.title}.`}
        breadcrumbs={[
          { name: "Άρθρα", href: "/articles" },
          { name: `#${tag.title}`, href: `/articles/tag/${slug}` },
        ]}
      >
        <ArticleFilters categories={categories} tags={tags} activeTag={slug} />
      </PageHeader>
      <div className="container-site py-10 sm:py-14">
        <h2 className="sr-only">Άρθρα με tag {tag.title}</h2>
        <ArticleGrid result={result} hrefFor={(p) => buildHref(`/articles/tag/${slug}`, { page: p })} />
      </div>
    </>
  );
}
