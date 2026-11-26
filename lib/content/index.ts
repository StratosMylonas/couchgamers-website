import "server-only";
import { cache } from "react";
import type {
  AboutPage,
  Article,
  ArticleSummary,
  Author,
  HomePage,
  LegalPage,
  Livestream,
  MediaKit,
  Paginated,
  PartnershipStats,
  PartnershipsPage,
  Platform,
  Review,
  ReviewSummary,
  SiteSettings,
  SocialLink,
  Video,
  VideoPlatform,
} from "@/types/content";
import { isSanityConfigured } from "@/sanity/env";
import type { ArticleIndexEntry, ContentSource } from "./source";
import { sampleSource } from "./source-sample";
import { sanitySource } from "./source-sanity";
import {
  sampleAboutPage,
  sampleHomePage,
  sampleLegalPages,
  samplePartnershipsPage,
  sampleSiteSettings,
} from "./sample-data";
import { toArticleSummary, toReviewSummary } from "./summaries";
import { searchKey } from "@/lib/slugify";
import { DEFAULT_MEDIA_KIT_URL, DEFAULT_SOCIALS } from "@/lib/site";
import { compareByScore } from "@/lib/reviews/scoring";

const source: ContentSource = isSanityConfigured ? sanitySource : sampleSource;

export const contentMode = source.kind;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

export const ARTICLES_PAGE_SIZE = 12;
export const REVIEWS_PAGE_SIZE = 12;

function paginate<T>(items: T[], page: number, pageSize: number): Paginated<T> {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(Math.max(1, Math.floor(page) || 1), totalPages);
  return {
    items: items.slice((current - 1) * pageSize, current * pageSize),
    total: items.length,
    page: current,
    pageSize,
    totalPages,
  };
}

function matches(query: string | undefined, ...fields: (string | undefined)[]): boolean {
  if (!query?.trim()) return true;
  const haystack = searchKey(fields.filter(Boolean).join(" "));
  return searchKey(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => haystack.includes(term));
}

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

export interface ResolvedSettings extends SiteSettings {
  socials: SocialLink[];
}

export const getSettings = cache(async (): Promise<ResolvedSettings> => {
  const [settings, socials] = await Promise.all([source.siteSettings(), source.socials()]);
  const links = socials?.links?.length ? socials.links : DEFAULT_SOCIALS;
  const discord = socials?.discordInvite ?? links.find((l) => l.platform === "discord")?.url ?? sampleSiteSettings.discordUrl;
  return {
    ...sampleSiteSettings,
    ...Object.fromEntries(Object.entries(settings ?? {}).filter(([, v]) => v !== undefined)),
    discordUrl: discord,
    socials: links,
  };
});

// ---------------------------------------------------------------------------
// Articles
// ---------------------------------------------------------------------------

const getArticleIndex = cache((): Promise<ArticleIndexEntry[]> => source.articleIndex());

export async function getAllArticles(): Promise<ArticleSummary[]> {
  return (await getArticleIndex()).map(toArticleSummary);
}

export interface ArticleQuery {
  page?: number;
  pageSize?: number;
  q?: string;
  category?: string;
  tag?: string;
  author?: string;
  excludeIds?: string[];
}

export async function getArticles(query: ArticleQuery = {}): Promise<Paginated<ArticleSummary>> {
  const all = await getArticleIndex();
  const filtered = all.filter(
    (a) =>
      (!query.category || a.category?.slug === query.category) &&
      (!query.tag || a.tags.some((t) => t.slug === query.tag)) &&
      (!query.author || a.authors.some((au) => au.slug === query.author)) &&
      !query.excludeIds?.includes(a.id) &&
      matches(query.q, a.title, a.subtitle, a.excerpt, a.category?.title, a.focusKeyword, ...a.tags.map((t) => t.title)),
  );
  return paginate(filtered.map(toArticleSummary), query.page ?? 1, query.pageSize ?? ARTICLES_PAGE_SIZE);
}

export async function getFeaturedArticle(): Promise<ArticleSummary | null> {
  const all = await getArticleIndex();
  const featured = all.find((a) => a.featured) ?? all[0];
  return featured ? toArticleSummary(featured) : null;
}

export interface ArticleWithContext {
  article: Article;
  related: ArticleSummary[];
  previous: ArticleSummary | null;
  next: ArticleSummary | null;
}

export const getArticle = cache(async (slug: string): Promise<ArticleWithContext | null> => {
  const [article, all] = await Promise.all([source.article(slug), getArticleIndex()]);
  if (!article) return null;

  const others = all.filter((a) => a.id !== article.id);
  const tagSlugs = new Set(article.tags.map((t) => t.slug));
  const related = others
    .map((a) => ({
      a,
      score: (a.category?.slug === article.category?.slug ? 3 : 0) + a.tags.filter((t) => tagSlugs.has(t.slug)).length,
    }))
    .sort((x, y) => y.score - x.score || y.a.publishedAt.localeCompare(x.a.publishedAt))
    .slice(0, 3)
    .map(({ a }) => toArticleSummary(a));

  const index = all.findIndex((a) => a.id === article.id);
  const newer = index > 0 ? all[index - 1] : undefined;
  const older = index >= 0 ? all[index + 1] : undefined;

  return {
    article,
    related,
    previous: older ? toArticleSummary(older) : null,
    next: newer ? toArticleSummary(newer) : null,
  };
});

export async function getArticleSlugs(): Promise<string[]> {
  return (await getArticleIndex()).map((a) => a.slug);
}

// ---------------------------------------------------------------------------
// Taxonomy & authors
// ---------------------------------------------------------------------------

export const getCategories = cache(() => source.categories());
export const getTags = cache(() => source.tags());
export const getAuthors = cache(() => source.authors());

export async function getCategory(slug: string) {
  return (await getCategories()).find((c) => c.slug === slug) ?? null;
}

export async function getTag(slug: string) {
  return (await getTags()).find((t) => t.slug === slug) ?? null;
}

export async function getAuthor(slug: string): Promise<Author | null> {
  return (await getAuthors()).find((a) => a.slug === slug) ?? null;
}

/** Categories that actually contain published articles (avoids thin/empty pages). */
export async function getCategoriesWithCounts() {
  const [categories, all] = await Promise.all([getCategories(), getArticleIndex()]);
  return categories.map((c) => ({ ...c, count: all.filter((a) => a.category?.slug === c.slug).length }));
}

export async function getTagsWithCounts() {
  const [tags, all] = await Promise.all([getTags(), getArticleIndex()]);
  return tags
    .map((t) => ({ ...t, count: all.filter((a) => a.tags.some((x) => x.slug === t.slug)).length }))
    .filter((t) => t.count > 0);
}

// ---------------------------------------------------------------------------
// Reviews
// ---------------------------------------------------------------------------

const getReviewIndex = cache(() => source.reviewIndex());

export type ReviewSort = "newest" | "oldest" | "score-desc" | "score-asc";

export interface ReviewQuery {
  page?: number;
  q?: string;
  platform?: string;
  genre?: string;
  sort?: ReviewSort;
}

export async function getAllReviews(): Promise<ReviewSummary[]> {
  return getReviewIndex();
}

export async function getReviews(query: ReviewQuery = {}): Promise<Paginated<ReviewSummary>> {
  const all = await getReviewIndex();
  const filtered = all.filter(
    (r) =>
      (!query.platform || r.platforms.includes(query.platform as Platform)) &&
      (!query.genre || r.genres.some((g) => searchKey(g) === searchKey(query.genre!))) &&
      matches(query.q, r.gameTitle, r.headline, r.summary, ...r.genres),
  );
  const sorted = [...filtered].sort((a, b) => {
    switch (query.sort) {
      case "oldest":
        return a.publishedAt.localeCompare(b.publishedAt);
      case "score-desc":
        return compareByScore("desc")(a.scoring, b.scoring) || b.publishedAt.localeCompare(a.publishedAt);
      case "score-asc":
        return compareByScore("asc")(a.scoring, b.scoring) || b.publishedAt.localeCompare(a.publishedAt);
      default:
        return b.publishedAt.localeCompare(a.publishedAt);
    }
  });
  return paginate(sorted, query.page ?? 1, REVIEWS_PAGE_SIZE);
}

export async function getReviewFacets() {
  const all = await getReviewIndex();
  const platforms = [...new Set(all.flatMap((r) => r.platforms))];
  const genres = [...new Set(all.flatMap((r) => r.genres))].sort((a, b) => a.localeCompare(b, "el"));
  return { platforms, genres };
}

export interface ReviewWithContext {
  review: Review;
  related: ReviewSummary[];
}

export const getReview = cache(async (slug: string): Promise<ReviewWithContext | null> => {
  const [review, all] = await Promise.all([source.review(slug), getReviewIndex()]);
  if (!review) return null;
  const genres = new Set(review.genres.map(searchKey));
  const related = all
    .filter((r) => r.id !== review.id)
    .map((r) => ({ r, score: r.genres.filter((g) => genres.has(searchKey(g))).length }))
    .sort((x, y) => y.score - x.score || y.r.publishedAt.localeCompare(x.r.publishedAt))
    .slice(0, 3)
    .map(({ r }) => r);
  return { review, related };
});

export async function getReviewSlugs(): Promise<string[]> {
  return (await getReviewIndex()).map((r) => r.slug);
}

// ---------------------------------------------------------------------------
// Videos & livestreams
// ---------------------------------------------------------------------------

export const getVideos = cache(() => source.videos());

export async function getFilteredVideos(platform?: string, category?: string): Promise<Video[]> {
  const all = await getVideos();
  return all.filter((v) => (!platform || v.platform === (platform as VideoPlatform)) && (!category || v.category === category));
}

export async function getVideoCategories(): Promise<string[]> {
  return [...new Set((await getVideos()).map((v) => v.category).filter((c): c is string => Boolean(c)))];
}

export interface Schedule {
  upcoming: Livestream[];
  past: Livestream[];
}

export async function getSchedule(now = Date.now()): Promise<Schedule> {
  const all = await source.livestreams();
  const upcoming: Livestream[] = [];
  const past: Livestream[] = [];
  for (const stream of all) {
    const start = stream.scheduledAt ? new Date(stream.scheduledAt).getTime() : NaN;
    const end = start + (stream.durationMinutes ?? 180) * 60_000;
    if (stream.status === "scheduled" && Number.isFinite(start) && end >= now) upcoming.push(stream);
    else if (stream.status !== "cancelled" || Number.isFinite(start)) past.push(stream);
  }
  upcoming.sort((a, b) => (a.scheduledAt ?? "").localeCompare(b.scheduledAt ?? ""));
  past.sort((a, b) => (b.scheduledAt ?? "").localeCompare(a.scheduledAt ?? ""));
  return { upcoming, past: past.filter((s) => s.status !== "cancelled").slice(0, 8) };
}

// ---------------------------------------------------------------------------
// Pages
// ---------------------------------------------------------------------------

export const getHomePage = cache(async (): Promise<HomePage> => {
  const [raw, articles, reviews, videos] = await Promise.all([source.homePage(), getArticleIndex(), getReviewIndex(), getVideos()]);
  const featuredMixed = raw?.featuredMixed?.length ? raw.featuredMixed : null;

  const featuredArticles = featuredMixed
    ? (featuredMixed.filter((x) => !("gameTitle" in x)) as ArticleSummary[])
    : articles.slice(0, 5).map(toArticleSummary);

  return {
    ...sampleHomePage,
    ...Object.fromEntries(Object.entries(raw ?? {}).filter(([, v]) => v !== undefined && !(Array.isArray(v) && v.length === 0))),
    featuredArticles,
    featuredReviews: raw?.featuredReviews?.length ? raw.featuredReviews : reviews.slice(0, 4).map(toReviewSummary),
    featuredVideos: raw?.featuredVideos?.length
      ? raw.featuredVideos
      : [...videos.filter((v) => v.featured), ...videos.filter((v) => !v.featured)].slice(0, 6),
  } as HomePage;
});

/** Home lead: the editor's first pick (article or review), else the newest article. */
export async function getHomeLead(): Promise<(ArticleSummary | ReviewSummary)[]> {
  const [raw, articles, reviews] = await Promise.all([source.homePage(), getArticleIndex(), getReviewIndex()]);
  if (raw?.featuredMixed?.length) return raw.featuredMixed.slice(0, 4);
  const lead = articles.find((a) => a.featured) ?? articles[0];
  const review = reviews.find((r) => r.featured) ?? reviews[0];
  const rest = articles.filter((a) => a.id !== lead?.id).slice(0, review ? 2 : 3);
  return [
    ...(lead ? [toArticleSummary(lead)] : []),
    ...(review ? [toReviewSummary(review)] : []),
    ...rest.map(toArticleSummary),
  ];
}

export const getAboutPage = cache(async (): Promise<AboutPage> => {
  const [raw, authors] = await Promise.all([source.aboutPage(), getAuthors()]);
  const merged = {
    ...sampleAboutPage,
    ...Object.fromEntries(Object.entries(raw ?? {}).filter(([, v]) => v !== undefined)),
  } as AboutPage;
  if (!raw?.creators?.length) merged.creators = authors;
  return merged;
});

export const getPartnershipsPage = cache(async (): Promise<PartnershipsPage> => {
  const raw = await source.partnershipsPage();
  return {
    ...samplePartnershipsPage,
    ...Object.fromEntries(Object.entries(raw ?? {}).filter(([, v]) => v !== undefined)),
  } as PartnershipsPage;
});

export const getPartnershipStats = cache(async (): Promise<PartnershipStats | null> => {
  const stats = await source.partnershipStats();
  return stats?.stats?.length ? stats : null;
});

export const getMediaKit = cache(async (): Promise<MediaKit> => {
  const kit = await source.mediaKit();
  return kit?.url ? kit : { url: DEFAULT_MEDIA_KIT_URL, fileName: "couchgamers-media-kit.pdf", sizeBytes: 146454 };
});

export const getLegalPage = cache(async (key: string): Promise<LegalPage | null> => {
  const page = await source.legalPage(key);
  return page ?? sampleLegalPages.find((p) => p.slug === key) ?? null;
});

export { isReview } from "./summaries";
