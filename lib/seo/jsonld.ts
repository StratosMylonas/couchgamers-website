import type { Article, Author, Review, SocialLink, Video } from "@/types/content";
import { DEFAULT_EMAIL, LOGOS, SITE_NAME, SITE_URL, absoluteUrl } from "@/lib/site";
import { PLATFORM_LABELS } from "@/lib/format";
import { getEmbed } from "@/lib/embeds";
import { LOCALE_META, localePath, type Locale } from "@/lib/i18n/config";

type Json = Record<string, unknown>;

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

const imageUrl = (src: string) => absoluteUrl(src);

export function organizationJsonLd(socials: SocialLink[], email = DEFAULT_EMAIL, founders: Author[] = []): Json {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID,
    name: SITE_NAME,
    alternateName: ["CouchGamers", "Couch Gamers GR"],
    url: SITE_URL,
    logo: { "@type": "ImageObject", url: absoluteUrl(LOGOS.badge.src), width: LOGOS.badge.width, height: LOGOS.badge.height },
    email,
    sameAs: socials.filter((s) => s.platform !== "email").map((s) => s.url),
    contactPoint: [{ "@type": "ContactPoint", contactType: "business inquiries", email, availableLanguage: ["el", "en"] }],
    ...(founders.length ? { founder: founders.map((f) => ({ "@type": "Person", name: f.name, url: absoluteUrl(`/authors/${f.slug}`) })) } : {}),
  };
}

export function websiteJsonLd(description: string, locale: Locale = "el"): Json {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SITE_URL,
    name: SITE_NAME,
    description,
    inLanguage: LOCALE_META[locale].intl,
    publisher: { "@id": ORG_ID },
  };
}

export function webPageJsonLd(opts: { path: string; name: string; description: string; type?: string; locale?: Locale }): Json {
  return {
    "@context": "https://schema.org",
    "@type": opts.type ?? "WebPage",
    "@id": `${absoluteUrl(opts.path)}#webpage`,
    url: absoluteUrl(opts.path),
    name: opts.name,
    description: opts.description,
    inLanguage: LOCALE_META[opts.locale ?? "el"].intl,
    isPartOf: { "@id": WEBSITE_ID },
    publisher: { "@id": ORG_ID },
  };
}

export function breadcrumbJsonLd(items: { name: string; href: string }[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.name, item: absoluteUrl(item.href) })),
  };
}

export function personJsonLd(author: Author): Json {
  return {
    "@type": "Person",
    "@id": `${absoluteUrl(`/authors/${author.slug}`)}#person`,
    name: author.name,
    url: absoluteUrl(`/authors/${author.slug}`),
    ...(author.role ? { jobTitle: author.role } : {}),
    ...(author.image ? { image: imageUrl(author.image.src) } : {}),
    ...(author.socials?.length ? { sameAs: author.socials.map((s) => s.url) } : {}),
    worksFor: { "@id": ORG_ID },
  };
}

export function profilePageJsonLd(author: Author): Json {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: absoluteUrl(`/authors/${author.slug}`),
    inLanguage: "el-GR",
    mainEntity: personJsonLd(author),
  };
}

export function articleJsonLd(article: Article): Json {
  const url = absoluteUrl(localePath(article.language, `/articles/${article.slug}`));
  const images = [article.seo.socialImage, article.image].filter(Boolean).map((i) => imageUrl(i!.src));
  return {
    "@context": "https://schema.org",
    "@type": article.category?.slug === "gaming-nea" ? "NewsArticle" : "Article",
    "@id": `${url}#article`,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    headline: article.title.slice(0, 110),
    ...(article.subtitle ? { alternativeHeadline: article.subtitle } : {}),
    description: article.seo.description ?? article.excerpt,
    ...(images.length ? { image: images } : {}),
    datePublished: article.publishedAt,
    dateModified: article.updatedAt ?? article.publishedAt,
    author: article.authors.map(personJsonLd),
    publisher: { "@id": ORG_ID },
    inLanguage: LOCALE_META[article.language].intl,
    ...(article.category ? { articleSection: article.category.title } : {}),
    ...(article.tags.length ? { keywords: article.tags.map((t) => t.title).join(", ") } : {}),
    isPartOf: { "@id": WEBSITE_ID },
  };
}

/**
 * Critic review of a video game. Only emitted with a rating for genuine editorial
 * reviews; sample content gets plain Article markup so no rating is ever invented.
 * No price/offer data is added because we do not have it.
 */
export function reviewJsonLd(review: Review): Json {
  const url = absoluteUrl(localePath(review.language, `/reviews/${review.slug}`));
  const image = [review.seo.socialImage, review.image, review.cover].filter(Boolean).map((i) => imageUrl(i!.src));
  const base = {
    "@context": "https://schema.org",
    "@id": `${url}#review`,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    headline: review.headline.slice(0, 110),
    description: review.seo.description ?? review.summary,
    ...(image.length ? { image } : {}),
    datePublished: review.publishedAt,
    dateModified: review.updatedAt ?? review.publishedAt,
    author: review.authors.map(personJsonLd),
    publisher: { "@id": ORG_ID },
    inLanguage: LOCALE_META[review.language].intl,
  };
  // Sample reviews have illustrative scores and pending reviews have none: no rating markup.
  if (review.isSample || review.scoring.kind === "pending") return { ...base, "@type": "Article" };

  const notes = (items: string[]) => ({
    "@type": "ItemList",
    itemListElement: items.map((name, i) => ({ "@type": "ListItem", position: i + 1, name })),
  });

  return {
    ...base,
    "@type": "Review",
    name: review.headline,
    reviewBody: review.verdict || review.summary,
    reviewRating: { "@type": "Rating", ratingValue: review.scoring.final, bestRating: 10, worstRating: 0 },
    ...(review.pros.length ? { positiveNotes: notes(review.pros) } : {}),
    ...(review.cons.length ? { negativeNotes: notes(review.cons) } : {}),
    itemReviewed: {
      "@type": "VideoGame",
      name: review.gameTitle,
      ...(review.cover || review.image ? { image: imageUrl((review.cover ?? review.image)!.src) } : {}),
      ...(review.platforms.length ? { gamePlatform: review.platforms.map((p) => PLATFORM_LABELS[p]) } : {}),
      ...(review.genres.length ? { genre: review.genres } : {}),
      ...(review.developer ? { author: { "@type": "Organization", name: review.developer } } : {}),
      ...(review.publisher ? { publisher: { "@type": "Organization", name: review.publisher } } : {}),
      ...(review.releaseDate ? { datePublished: review.releaseDate } : {}),
      applicationCategory: "Game",
    },
  };
}

/** VideoObject only for entries with a playable embed, a thumbnail and an upload date. */
export function videoJsonLd(videos: Video[]): Json[] {
  return videos.flatMap((video) => {
    const embed = getEmbed(video.url);
    const thumbnail = video.thumbnail?.src ?? embed?.thumbnail;
    if (!embed || !thumbnail || !video.publishedAt || video.isSample) return [];
    return [
      {
        "@context": "https://schema.org",
        "@type": "VideoObject",
        name: video.title,
        description: video.description ?? video.title,
        thumbnailUrl: [imageUrl(thumbnail)],
        uploadDate: video.publishedAt,
        embedUrl: embed.src.split("?")[0],
        url: video.url,
        inLanguage: "el-GR",
        publisher: { "@id": ORG_ID },
      },
    ];
  });
}
