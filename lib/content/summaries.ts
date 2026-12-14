import type { Article, ArticleSummary, Review, ReviewSummary } from "@/types/content";

export function toArticleSummary(a: Article | ArticleSummary): ArticleSummary {
  return {
    id: a.id,
    slug: a.slug,
    title: a.title,
    subtitle: a.subtitle,
    excerpt: a.excerpt,
    image: a.image,
    category: a.category,
    tags: a.tags,
    authors: a.authors,
    publishedAt: a.publishedAt,
    updatedAt: a.updatedAt,
    readingTime: a.readingTime,
    featured: a.featured,
    isSample: a.isSample,
    language: a.language,
  };
}

export function toReviewSummary(r: Review | ReviewSummary): ReviewSummary {
  return {
    id: r.id,
    slug: r.slug,
    gameTitle: r.gameTitle,
    headline: r.headline,
    summary: r.summary,
    cover: r.cover,
    image: r.image,
    scoring: r.scoring,
    platforms: r.platforms,
    genres: r.genres,
    releaseDate: r.releaseDate,
    publishedAt: r.publishedAt,
    updatedAt: r.updatedAt,
    authors: r.authors,
    featured: r.featured,
    isSample: r.isSample,
    language: r.language,
  };
}

export function isReview(item: ArticleSummary | ReviewSummary): item is ReviewSummary {
  return "gameTitle" in item;
}
