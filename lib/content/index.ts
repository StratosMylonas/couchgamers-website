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
import {
  englishAboutPage,
  englishAuthors,
  englishHomePage,
  englishLegalPages,
  englishPartnershipsPage,
  englishSiteSettings,
} from "./sample-data-en";
import { toArticleSummary, toReviewSummary } from "./summaries";
import { searchKey } from "@/lib/slugify";
import { DEFAULT_MEDIA_KIT_URL, DEFAULT_SOCIALS } from "@/lib/site";
import { compareByScore } from "@/lib/reviews/scoring";
import type { Locale } from "@/lib/i18n/config";

const source: ContentSource = isSanityConfigured ? sanitySource : sampleSource;

export const contentMode = source.kind;

/** True when singletons come from Sanity, false when they are the Greek sample data. */
const fromCms = source.kind === "sanity";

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

/** Drops undefined values (and, optionally, empty arrays) so they don't override defaults. */
function defined<T extends object>(value: T | null | undefined, dropEmptyArrays = false): Partial<T> {
  return Object.fromEntries(
    Object.entries(value ?? {}).filter(([, v]) => v !== undefined && !(dropEmptyArrays && Array.isArray(v) && v.length === 0)),
  ) as Partial<T>;
}

/** Name, role and bio in the page language; anything without an English version stays Greek. */
export function localizeAuthor(author: Author, locale: Locale): Author {
  if (locale === "el") return author;
  const fallback = englishAuthors[author.slug];
  return {
    ...author,
    name: author.en?.name || fallback?.name || author.name,
    role: author.en?.role || fallback?.role || author.role,
    shortBio: author.en?.shortBio || fallback?.shortBio || author.shortBio,
    image: author.image && fallback?.imageAlt ? { ...author.image, alt: fallback.imageAlt } : author.image,
  };
}

function localizeAuthors<T extends { authors: Author[] }>(item: T, locale: Locale): T {
  return locale === "el" ? item : { ...item, authors: item.authors.map((a) => localizeAuthor(a, locale)) };
}

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

export interface ResolvedSettings extends SiteSettings {
  socials: SocialLink[];
}

export const getSettings = cache(async (locale: Locale = "el"): Promise<ResolvedSettings> => {
  const [settings, socials] = await Promise.all([source.siteSettings(), source.socials()]);
  const links = socials?.links?.length ? socials.links : DEFAULT_SOCIALS;
  const discord = socials?.discordInvite ?? links.find((l) => l.platform === "discord")?.url ?? sampleSiteSettings.discordUrl;
  const { en, ...greek } = settings ?? {};
  const base: SiteSettings = { ...sampleSiteSettings, ...defined(greek) };
  const localized: SiteSettings = locale === "en" ? { ...base, ...englishSiteSettings, ...defined(en) } : base;
  return { ...localized, discordUrl: discord, socials: links };
});

// ---------------------------------------------------------------------------
// Articles
// ---------------------------------------------------------------------------

const getArticleIndex = cache((): Promise<ArticleIndexEntry[]> => source.articleIndex());

/** Every published article, in either language. */
export async function getAllArticles(): Promise<ArticleSummary[]> {
  return (await getArticleIndex()).map(toArticleSummary);
}

async function getArticlesIn(locale: Locale): Promise<ArticleIndexEntry[]> {
  return (await getArticleIndex()).filter((a) => a.language === locale);
}

export interface ArticleQuery {
  page?: number;
  pageSize?: number;
  q?: string;
  category?: string;
  tag?: string;
  author?: string;
  excludeIds?: string[];
  /** Page language, for author names and bios. Lists show articles in every language. */
  locale?: Locale;
}

export async function getArticles(query: ArticleQuery = {}): Promise<Paginated<ArticleSummary>> {
  const locale = query.locale ?? "el";
  const all = await getArticleIndex();
  const filtered = all.filter(
    (a) =>
      (!query.category || a.category?.slug === query.category) &&
      (!query.tag || a.tags.some((t) => t.slug === query.tag)) &&
      (!query.author || a.authors.some((au) => au.slug === query.author)) &&
      !query.excludeIds?.includes(a.id) &&
      matches(query.q, a.title, a.subtitle, a.excerpt, a.category?.title, a.focusKeyword, ...a.tags.map((t) => t.title)),
  );
  return paginate(
    filtered.map((a) => localizeAuthors(toArticleSummary(a), locale)),
    query.page ?? 1,
    query.pageSize ?? ARTICLES_PAGE_SIZE,
  );
}

export async function getFeaturedArticle(locale: Locale = "el"): Promise<ArticleSummary | null> {
  const all = await getArticleIndex();
  const featured = all.find((a) => a.featured) ?? all[0];
  return featured ? localizeAuthors(toArticleSummary(featured), locale) : null;
}

export interface ArticleWithContext {
  article: Article;
  related: ArticleSummary[];
  previous: ArticleSummary | null;
  next: ArticleSummary | null;
}

/** Any article by slug, with related, previous and next articles. */
export const getArticle = cache(async (slug: string): Promise<ArticleWithContext | null> => {
  const [raw, index] = await Promise.all([source.article(slug), getArticleIndex()]);
  if (!raw) return null;
  const locale = raw.language;
  const article = localizeAuthors(raw, locale);
  const all = index;
  const summary = (a: ArticleIndexEntry) => localizeAuthors(toArticleSummary(a), locale);

  const others = all.filter((a) => a.id !== article.id);
  const tagSlugs = new Set(article.tags.map((t) => t.slug));
  const related = others
    .map((a) => ({
      a,
      score: (a.category?.slug === article.category?.slug ? 3 : 0) + a.tags.filter((t) => tagSlugs.has(t.slug)).length,
    }))
    .sort((x, y) => y.score - x.score || y.a.publishedAt.localeCompare(x.a.publishedAt))
    .slice(0, 3)
    .map(({ a }) => summary(a));

  const index_ = all.findIndex((a) => a.id === article.id);
  const newer = index_ > 0 ? all[index_ - 1] : undefined;
  const older = index_ >= 0 ? all[index_ + 1] : undefined;

  return {
    article,
    related,
    previous: older ? summary(older) : null,
    next: newer ? summary(newer) : null,
  };
});

export async function getArticleSlugs(locale: Locale = "el"): Promise<string[]> {
  return (await getArticlesIn(locale)).map((a) => a.slug);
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

async function getReviewsIn(locale: Locale): Promise<ReviewSummary[]> {
  return (await getReviewIndex()).filter((r) => r.language === locale);
}

export type ReviewSort = "newest" | "oldest" | "score-desc" | "score-asc";

export interface ReviewQuery {
  page?: number;
  q?: string;
  platform?: string;
  genre?: string;
  sort?: ReviewSort;
  /** Page language, for author names and bios. Lists show reviews in every language. */
  locale?: Locale;
}

/** Every published review, in either language. */
export async function getAllReviews(): Promise<ReviewSummary[]> {
  return getReviewIndex();
}

export async function getReviews(query: ReviewQuery = {}): Promise<Paginated<ReviewSummary>> {
  const locale = query.locale ?? "el";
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
  return paginate(
    sorted.map((r) => localizeAuthors(r, locale)),
    query.page ?? 1,
    REVIEWS_PAGE_SIZE,
  );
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

/** Any review by slug, with related reviews. */
export const getReview = cache(async (slug: string): Promise<ReviewWithContext | null> => {
  const [raw, index] = await Promise.all([source.review(slug), getReviewIndex()]);
  if (!raw) return null;
  const locale = raw.language;
  const review = localizeAuthors(raw, locale);
  const genres = new Set(review.genres.map(searchKey));
  const related = index
    .filter((r) => r.id !== review.id)
    .map((r) => ({ r, score: r.genres.filter((g) => genres.has(searchKey(g))).length }))
    .sort((x, y) => y.score - x.score || y.r.publishedAt.localeCompare(x.r.publishedAt))
    .slice(0, 3)
    .map(({ r }) => localizeAuthors(r, locale));
  return { review, related };
});

export async function getReviewSlugs(locale: Locale = "el"): Promise<string[]> {
  return (await getReviewsIn(locale)).map((r) => r.slug);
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

export const getHomePage = cache(async (locale: Locale = "el"): Promise<HomePage> => {
  const [raw, articles, reviews, videos] = await Promise.all([source.homePage(), getArticleIndex(), getReviewIndex(), getVideos()]);
  const { en, featuredMixed, featuredReviews: pickedReviews, featuredVideos: pickedVideos, ...greek } = raw ?? {};
  const picked = featuredMixed ?? [];

  const featuredArticles = picked.length
    ? (picked.filter((x) => !("gameTitle" in x)) as ArticleSummary[])
    : articles.slice(0, 5).map(toArticleSummary);
  const ownReviews = pickedReviews ?? [];

  return {
    ...sampleHomePage,
    ...defined(greek, true),
    ...(locale === "en" ? { ...englishHomePage, ...defined(en) } : {}),
    featuredArticles: featuredArticles.map((a) => localizeAuthors(a, locale)),
    featuredReviews: (ownReviews.length ? ownReviews : reviews.slice(0, 4).map(toReviewSummary)).map((r) => localizeAuthors(r, locale)),
    featuredVideos: pickedVideos?.length ? pickedVideos : [...videos.filter((v) => v.featured), ...videos.filter((v) => !v.featured)].slice(0, 6),
  } as HomePage;
});

/** Home lead: the editor's picks (articles or reviews), else the newest article and review. */
export async function getHomeLead(locale: Locale = "el"): Promise<(ArticleSummary | ReviewSummary)[]> {
  const [raw, articles, reviews] = await Promise.all([source.homePage(), getArticleIndex(), getReviewIndex()]);
  const picked = raw?.featuredMixed ?? [];
  if (picked.length) return picked.slice(0, 4).map((x) => localizeAuthors(x, locale));
  const lead = articles.find((a) => a.featured) ?? articles[0];
  const review = reviews.find((r) => r.featured) ?? reviews[0];
  const rest = articles.filter((a) => a.id !== lead?.id).slice(0, review ? 2 : 3);
  return [
    ...(lead ? [toArticleSummary(lead)] : []),
    ...(review ? [toReviewSummary(review)] : []),
    ...rest.map(toArticleSummary),
  ].map((x) => localizeAuthors(x, locale));
}

export const getAboutPage = cache(async (locale: Locale = "el"): Promise<AboutPage> => {
  const [raw, authors] = await Promise.all([source.aboutPage(), getAuthors()]);
  const { en, ...greek } = raw ?? {};
  const merged = { ...sampleAboutPage, ...defined(greek) } as AboutPage;
  if (!raw?.creators?.length) merged.creators = authors;
  if (locale === "el") return merged;

  return {
    ...merged,
    ...englishAboutPage,
    ...defined(en),
    story: en?.story ?? merged.story,
    heroImage: fromCms && raw?.heroImage ? raw.heroImage : englishAboutPage.heroImage,
    gallery: fromCms && raw?.gallery?.length ? raw.gallery : englishAboutPage.gallery,
    creators: merged.creators.map((c) => localizeAuthor(c, locale)),
  };
});

export const getPartnershipsPage = cache(async (locale: Locale = "el"): Promise<PartnershipsPage> => {
  const raw = await source.partnershipsPage();
  const { en, ...greek } = raw ?? {};
  const merged = { ...samplePartnershipsPage, ...defined(greek) } as PartnershipsPage;
  if (locale === "el") return merged;

  // Once the audience is managed in Sanity, untranslated figures come from the Greek fields rather than the older English defaults.
  const cmsAudience = fromCms && Boolean(raw?.audience?.length || raw?.audienceSummary);
  return {
    ...merged,
    ...englishPartnershipsPage,
    ...defined(en),
    audience: en?.audience ?? (cmsAudience ? merged.audience : englishPartnershipsPage.audience),
    audienceSummary: en?.audienceSummary ?? (cmsAudience ? merged.audienceSummary : englishPartnershipsPage.audienceSummary),
    ratesNote: en?.ratesNote ?? merged.ratesNote,
    heroImage: fromCms && raw?.heroImage ? raw.heroImage : englishPartnershipsPage.heroImage,
  };
});

export const getPartnershipStats = cache(async (locale: Locale = "el"): Promise<PartnershipStats | null> => {
  const stats = await source.partnershipStats();
  if (!stats?.stats?.length) return null;
  if (locale === "el") return stats;
  return { ...stats, stats: stats.stats.map((s) => ({ ...s, label: s.labelEn || s.label, note: s.noteEn || s.note })) };
});

export const getMediaKit = cache(async (): Promise<MediaKit> => {
  const kit = await source.mediaKit();
  return kit?.url ? kit : { url: DEFAULT_MEDIA_KIT_URL, fileName: "couchgamers-media-kit.pdf", sizeBytes: 146454 };
});

export const getLegalPage = cache(async (key: string, locale: Locale = "el"): Promise<LegalPage | null> => {
  const page = await source.legalPage(key, locale);
  const fallback = locale === "en" ? englishLegalPages : sampleLegalPages;
  return page ?? fallback.find((p) => p.slug === key) ?? null;
});

export { isReview } from "./summaries";
