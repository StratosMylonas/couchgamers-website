import type { MetadataRoute } from "next";
import { getAllArticles, getAllReviews, getAuthors, getCategoriesWithCounts, getTagsWithCounts } from "@/lib/content";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 3600;

/** Tag archives below this size are noindex, so they stay out of the sitemap too. */
const MIN_TAG_ARTICLES = 3;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, reviews, authors, categories, tags] = await Promise.all([
    getAllArticles(),
    getAllReviews(),
    getAuthors(),
    getCategoriesWithCounts(),
    getTagsWithCounts(),
  ]);

  const latest = [...articles, ...reviews].map((i) => i.updatedAt ?? i.publishedAt).sort().at(-1);
  const page = (path: string, priority: number, lastModified?: string): MetadataRoute.Sitemap[number] => ({
    url: absoluteUrl(path),
    ...(lastModified ? { lastModified } : {}),
    priority,
  });

  return [
    page("/", 1, latest),
    page("/articles", 0.9, articles[0]?.updatedAt ?? articles[0]?.publishedAt),
    page("/reviews", 0.9, reviews[0]?.updatedAt ?? reviews[0]?.publishedAt),
    page("/reviews/methodology", 0.5),
    page("/videos", 0.7),
    page("/live", 0.6),
    page("/about", 0.6),
    page("/partnerships", 0.6),
    page("/contact", 0.4),
    page("/privacy-policy", 0.1),
    page("/cookie-policy", 0.1),
    page("/terms", 0.1),
    ...categories.filter((c) => c.count > 0).map((c) => page(`/articles/category/${c.slug}`, 0.7)),
    ...tags.filter((t) => t.count >= MIN_TAG_ARTICLES).map((t) => page(`/articles/tag/${t.slug}`, 0.4)),
    ...authors.map((a) => page(`/authors/${a.slug}`, 0.5)),
    ...articles.map((a) => ({
      ...page(`/articles/${a.slug}`, 0.8, a.updatedAt ?? a.publishedAt),
      ...(a.image ? { images: [absoluteUrl(a.image.src)] } : {}),
    })),
    ...reviews.filter((r) => !r.isSample).map((r) => ({
      ...page(`/reviews/${r.slug}`, 0.8, r.updatedAt ?? r.publishedAt),
      ...(r.image || r.cover ? { images: [absoluteUrl((r.image ?? r.cover)!.src)] } : {}),
    })),
  ];
}
