import "server-only";
import type {
  Article,
  ArticleSummary,
  Author,
  ImageData,
  Livestream,
  Platform,
  Review,
  ReviewSummary,
  RichText,
  Seo,
  SocialLink,
  Video,
} from "@/types/content";
import type { ArticleIndexEntry, ContentSource } from "./source";
import { sanityFetch } from "@/sanity/lib/fetch";
import * as Q from "@/sanity/lib/queries";
import { readingTimeFromWords } from "@/lib/format";
import { resolveScoring } from "@/lib/reviews/scoring";
import type { Locale } from "@/lib/i18n/config";

/* eslint-disable @typescript-eslint/no-explicit-any -- raw GROQ results are validated by the mappers below */
type Raw = Record<string, any> | null | undefined;

const richText = (raw: unknown): RichText => (Array.isArray(raw) ? raw : []);

export function mapImage(raw: Raw): ImageData | undefined {
  if (!raw?.src || !raw.width || !raw.height) return undefined;
  return {
    src: raw.src,
    width: raw.width,
    height: raw.height,
    alt: raw.alt ?? "",
    caption: raw.caption ?? undefined,
    credit: raw.credit ?? undefined,
    lqip: raw.lqip ?? undefined,
    hotspot: raw.hotspot ? { x: raw.hotspot.x, y: raw.hotspot.y } : undefined,
  };
}

const mapSocials = (raw: unknown): SocialLink[] =>
  Array.isArray(raw) ? raw.filter((s) => s?.platform && s?.url).map((s) => ({ platform: s.platform, url: s.url, handle: s.handle })) : [];

export function mapAuthor(raw: Raw): Author | null {
  if (!raw?.name || !raw.slug) return null;
  return {
    name: raw.name,
    slug: raw.slug,
    role: raw.role ?? undefined,
    shortBio: raw.shortBio ?? undefined,
    bio: Array.isArray(raw.bio) ? raw.bio : undefined,
    image: mapImage(raw.image),
    socials: mapSocials(raw.socials),
    en: raw.en ? { name: raw.en.name ?? undefined, role: raw.en.role ?? undefined, shortBio: raw.en.shortBio ?? undefined } : undefined,
  };
}

const mapAuthors = (raw: unknown): Author[] => (Array.isArray(raw) ? raw.map(mapAuthor).filter((a): a is Author => a !== null) : []);

const mapTaxonomy = (raw: Raw) => (raw?.slug && raw.title ? { slug: raw.slug as string, title: raw.title as string, description: raw.description ?? undefined } : undefined);

function mapSeo(raw: Raw): Seo {
  return {
    title: raw?.title ?? undefined,
    description: raw?.description ?? undefined,
    focusKeyword: raw?.focusKeyword ?? undefined,
    secondaryKeywords: Array.isArray(raw?.secondaryKeywords) ? raw.secondaryKeywords : undefined,
    socialImage: mapImage(raw?.socialImage),
    noIndex: Boolean(raw?.noIndex),
  };
}

export function mapArticleSummary(raw: Raw): ArticleIndexEntry | null {
  if (!raw?.slug || !raw.title || !raw.publishedAt) return null;
  return {
    id: raw.id,
    slug: raw.slug,
    title: raw.title,
    subtitle: raw.subtitle ?? undefined,
    excerpt: raw.excerpt ?? "",
    image: mapImage(raw.image),
    category: mapTaxonomy(raw.category),
    tags: Array.isArray(raw.tags) ? raw.tags.map(mapTaxonomy).filter((t: ReturnType<typeof mapTaxonomy>): t is NonNullable<typeof t> => Boolean(t)) : [],
    authors: mapAuthors(raw.authors),
    publishedAt: raw.publishedAt,
    updatedAt: raw.updatedAt ?? undefined,
    readingTime: readingTimeFromWords(raw.wordCount ?? 0),
    featured: Boolean(raw.featured),
    isSample: Boolean(raw.isSample),
    language: toLocale(raw.language),
    focusKeyword: raw.focusKeyword ?? undefined,
  };
}

export function mapReviewSummary(raw: Raw): ReviewSummary | null {
  if (!raw?.slug || !raw.gameTitle || !raw.publishedAt) return null;
  return {
    id: raw.id,
    slug: raw.slug,
    gameTitle: raw.gameTitle,
    headline: raw.headline ?? raw.gameTitle,
    summary: raw.summary ?? "",
    cover: mapImage(raw.cover),
    image: mapImage(raw.image),
    scoring: resolveScoring(raw.pillarScores, raw.legacyScore),
    platforms: raw.platforms ?? [],
    genres: raw.genres ?? [],
    releaseDate: raw.releaseDate ?? undefined,
    publishedAt: raw.publishedAt,
    updatedAt: raw.updatedAt ?? undefined,
    authors: mapAuthors(raw.authors),
    featured: Boolean(raw.featured),
    isSample: Boolean(raw.isSample),
    language: toLocale(raw.language),
  };
}

function mapVideo(raw: Raw): Video | null {
  if (!raw?.title || !raw.url || !raw.platform) return null;
  return {
    id: raw.id,
    title: raw.title,
    platform: raw.platform,
    url: raw.url,
    thumbnail: mapImage(raw.thumbnail),
    description: raw.description ?? undefined,
    category: raw.category ?? undefined,
    publishedAt: raw.publishedAt ?? undefined,
    featured: Boolean(raw.featured),
    isSample: Boolean(raw.isSample),
  };
}

function mapLivestream(raw: Raw): Livestream | null {
  if (!raw?.title || !raw.scheduledAt) return null;
  return {
    id: raw.id,
    title: raw.title,
    game: raw.game ?? undefined,
    description: raw.description ?? undefined,
    scheduledAt: raw.scheduledAt,
    durationMinutes: raw.durationMinutes ?? undefined,
    twitchUrl: raw.twitchUrl ?? "https://www.twitch.tv/couchgamersgr",
    vodUrl: raw.vodUrl ?? undefined,
    thumbnail: mapImage(raw.thumbnail),
    status: raw.status ?? "scheduled",
    isSample: Boolean(raw.isSample),
  };
}

const notNull = <T,>(x: T | null): x is T => x !== null;

const toLocale = (value: unknown): Locale => (value === "en" ? "en" : "el");

/** Undefined for missing or empty arrays, so English defaults apply instead of an empty section. */
const nonEmpty = <T,>(value: T[] | null | undefined): T[] | undefined => (Array.isArray(value) && value.length ? value : undefined);

const mapAnnouncement = (raw: Raw) => (raw?.text ? { text: raw.text as string, href: (raw.href as string | undefined) ?? undefined } : undefined);

export const sanitySource: ContentSource = {
  kind: "sanity",
  async articleIndex() {
    const raw = await sanityFetch<Raw[]>({ query: Q.ARTICLE_SUMMARIES_QUERY, tags: ["article"] });
    return (raw ?? []).map(mapArticleSummary).filter(notNull);
  },
  async article(slug) {
    const raw = await sanityFetch<Raw>({ query: Q.ARTICLE_QUERY, params: { slug }, tags: ["article", `article:${slug}`] });
    const summary = mapArticleSummary(raw);
    if (!summary || !raw) return null;
    const article: Article = { ...summary, body: Array.isArray(raw.body) ? raw.body : [], seo: mapSeo(raw.seo) };
    return article;
  },
  async reviewIndex() {
    const raw = await sanityFetch<Raw[]>({ query: Q.REVIEW_SUMMARIES_QUERY, tags: ["review"] });
    return (raw ?? []).map(mapReviewSummary).filter(notNull);
  },
  async review(slug) {
    const raw = await sanityFetch<Raw>({ query: Q.REVIEW_QUERY, params: { slug }, tags: ["review", `review:${slug}`] });
    const summary = mapReviewSummary(raw);
    if (!summary || !raw) return null;
    const reviewedPlatforms: Platform[] = raw.reviewedPlatforms?.length ? raw.reviewedPlatforms : raw.reviewedOn ? [raw.reviewedOn] : [];
    const review: Review = {
      ...summary,
      developer: raw.developer ?? undefined,
      publisher: raw.publisher ?? undefined,
      reviewedPlatforms,
      buildVersion: raw.buildVersion ?? undefined,
      reviewDate: raw.reviewDate ?? undefined,
      testSetup: raw.testSetup ?? undefined,
      copySource: raw.copySource ?? undefined,
      copySourceNote: raw.copySourceNote ?? undefined,
      body: richText(raw.body),
      pros: raw.pros ?? [],
      cons: raw.cons ?? [],
      verdict: raw.verdict ?? "",
      whoShouldPlay: raw.whoShouldPlay ?? undefined,
      valueForMoney: raw.valueForMoney?.rating || raw.valueForMoney?.note ? { rating: raw.valueForMoney.rating ?? undefined, note: raw.valueForMoney.note ?? undefined } : undefined,
      videoUrl: raw.videoUrl ?? undefined,
      seo: mapSeo(raw.seo),
    };
    return review;
  },
  async videos() {
    const raw = await sanityFetch<Raw[]>({ query: Q.VIDEOS_QUERY, tags: ["video"] });
    return (raw ?? []).map(mapVideo).filter(notNull);
  },
  async livestreams() {
    const raw = await sanityFetch<Raw[]>({ query: Q.LIVESTREAMS_QUERY, tags: ["livestream"] });
    return (raw ?? []).map(mapLivestream).filter(notNull);
  },
  async authors() {
    const raw = await sanityFetch<Raw[]>({ query: Q.AUTHORS_QUERY, tags: ["author"] });
    return mapAuthors(raw);
  },
  async categories() {
    const raw = await sanityFetch<Raw[]>({ query: Q.CATEGORIES_QUERY, tags: ["category"] });
    return (raw ?? []).map(mapTaxonomy).filter((c): c is NonNullable<typeof c> => Boolean(c));
  },
  async tags() {
    const raw = await sanityFetch<Raw[]>({ query: Q.TAGS_QUERY, tags: ["tag"] });
    return (raw ?? []).map(mapTaxonomy).filter((c): c is NonNullable<typeof c> => Boolean(c));
  },
  async siteSettings() {
    const raw = await sanityFetch<Raw>({ query: Q.SITE_SETTINGS_QUERY, tags: ["siteSettings"] });
    if (!raw) return null;
    return {
      siteName: raw.siteName ?? undefined,
      tagline: raw.tagline ?? undefined,
      description: raw.description ?? undefined,
      contactEmail: raw.contactEmail ?? undefined,
      businessEmail: raw.businessEmail ?? undefined,
      twitchChannel: raw.twitchChannel ?? undefined,
      announcement: mapAnnouncement(raw.announcement),
      en: raw.en
        ? { tagline: raw.en.tagline ?? undefined, description: raw.en.description ?? undefined, announcement: mapAnnouncement(raw.en.announcement) }
        : undefined,
    };
  },
  async socials() {
    const raw = await sanityFetch<Raw>({ query: Q.SOCIAL_SETTINGS_QUERY, tags: ["socialSettings"] });
    if (!raw) return null;
    return { links: mapSocials(raw.links), discordInvite: raw.discordInvite ?? undefined };
  },
  async homePage() {
    const raw = await sanityFetch<Raw>({ query: Q.HOME_PAGE_QUERY, tags: ["homePage", "article", "review", "video"] });
    if (!raw) return null;
    const mixed = (raw.featuredArticles ?? [])
      .map((item: Raw) => (item?._type === "review" ? mapReviewSummary(item) : mapArticleSummary(item)))
      .filter(notNull) as (ArticleSummary | ReviewSummary)[];
    return {
      heroKicker: raw.heroKicker ?? undefined,
      heroTitle: raw.heroTitle ?? undefined,
      heroText: raw.heroText ?? undefined,
      heroImage: mapImage(raw.heroImage),
      primaryCta: raw.primaryCta?.label ? raw.primaryCta : undefined,
      secondaryCta: raw.secondaryCta?.label ? raw.secondaryCta : undefined,
      aboutTitle: raw.aboutTitle ?? undefined,
      aboutText: raw.aboutText ?? undefined,
      partnershipTitle: raw.partnershipTitle ?? undefined,
      partnershipText: raw.partnershipText ?? undefined,
      featuredMixed: mixed,
      featuredReviews: (raw.featuredReviews ?? []).map(mapReviewSummary).filter(notNull),
      featuredVideos: (raw.featuredVideos ?? []).map(mapVideo).filter(notNull),
      en: raw.en
        ? {
            heroKicker: raw.en.heroKicker ?? undefined,
            heroTitle: raw.en.heroTitle ?? undefined,
            heroText: raw.en.heroText ?? undefined,
            primaryCta: raw.en.primaryCta?.label ? raw.en.primaryCta : undefined,
            secondaryCta: raw.en.secondaryCta?.label ? raw.en.secondaryCta : undefined,
            aboutTitle: raw.en.aboutTitle ?? undefined,
            aboutText: raw.en.aboutText ?? undefined,
            partnershipTitle: raw.en.partnershipTitle ?? undefined,
            partnershipText: raw.en.partnershipText ?? undefined,
          }
        : undefined,
    };
  },
  async aboutPage() {
    const raw = await sanityFetch<Raw>({ query: Q.ABOUT_PAGE_QUERY, tags: ["aboutPage", "author"] });
    if (!raw) return null;
    return {
      title: raw.title ?? undefined,
      intro: raw.intro ?? undefined,
      heroImage: mapImage(raw.heroImage),
      story: Array.isArray(raw.story) ? raw.story : undefined,
      creators: mapAuthors(raw.creators),
      philosophy: raw.philosophy ?? [],
      contentCategories: raw.contentCategories ?? [],
      achievements: raw.achievements ?? [],
      gallery: (raw.gallery ?? []).map(mapImage).filter(Boolean),
      en: raw.en
        ? {
            title: raw.en.title ?? undefined,
            intro: raw.en.intro ?? undefined,
            story: Array.isArray(raw.en.story) ? raw.en.story : undefined,
            philosophy: nonEmpty(raw.en.philosophy),
            contentCategories: nonEmpty(raw.en.contentCategories),
            achievements: nonEmpty(raw.en.achievements),
          }
        : undefined,
    };
  },
  async partnershipsPage() {
    const raw = await sanityFetch<Raw>({ query: Q.PARTNERSHIPS_PAGE_QUERY, tags: ["partnershipsPage"] });
    if (!raw) return null;
    return {
      title: raw.title ?? undefined,
      intro: raw.intro ?? undefined,
      heroImage: mapImage(raw.heroImage),
      audienceSummary: raw.audienceSummary ?? undefined,
      audience: raw.audience ?? [],
      capabilities: raw.capabilities ?? [],
      formats: raw.formats ?? [],
      campaigns: (raw.campaigns ?? []).map((c: Raw) => ({ ...c, image: mapImage(c?.image) })),
      showRates: Boolean(raw.showRates),
      ratesNote: raw.ratesNote ?? undefined,
      en: raw.en
        ? {
            title: raw.en.title ?? undefined,
            intro: raw.en.intro ?? undefined,
            audienceSummary: raw.en.audienceSummary ?? undefined,
            audience: nonEmpty(raw.en.audience),
            capabilities: nonEmpty(raw.en.capabilities),
            formats: nonEmpty(raw.en.formats),
            ratesNote: raw.en.ratesNote ?? undefined,
          }
        : undefined,
    };
  },
  async partnershipStats() {
    const raw = await sanityFetch<Raw>({ query: Q.PARTNERSHIP_STATS_QUERY, tags: ["partnershipStats"] });
    if (!raw) return null;
    return { stats: raw.stats ?? [], source: raw.source ?? undefined, updatedAt: raw.updatedAt ?? undefined };
  },
  async mediaKit() {
    const raw = await sanityFetch<Raw>({ query: Q.MEDIA_KIT_QUERY, tags: ["mediaKit"] });
    if (!raw?.url) return null;
    // Sanity CDN files are cross-origin, so the `download` attribute is ignored; `?dl=` forces a download.
    const url = `${raw.url}?dl=${encodeURIComponent(raw.fileName ?? "couchgamers-media-kit.pdf")}`;
    return { url, fileName: raw.fileName ?? undefined, sizeBytes: raw.sizeBytes ?? undefined, updatedAt: raw.updatedAt ?? undefined };
  },
  async legalPage(key, language) {
    const raw = await sanityFetch<Raw>({ query: Q.LEGAL_PAGE_QUERY, params: { key, language }, tags: ["legalPage"] });
    if (!raw?.title) return null;
    return {
      slug: key,
      title: raw.title,
      summary: raw.summary ?? undefined,
      body: Array.isArray(raw.body) ? raw.body : [],
      updatedAt: raw.updatedAt ?? undefined,
      requiresLegalReview: Boolean(raw.requiresLegalReview),
    };
  },
};
