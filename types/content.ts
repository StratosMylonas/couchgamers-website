import type { PortableTextBlock } from "@portabletext/react";
import type { COPY_SOURCE_LABELS, PillarScore, VALUE_FOR_MONEY_LABELS } from "@/lib/reviews/framework";
import type { Locale } from "@/lib/i18n/config";

export type RichText = PortableTextBlock[];

export interface ImageData {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption?: string;
  credit?: string;
  /** Focal point 0–1, used for CSS object-position. */
  hotspot?: { x: number; y: number };
  lqip?: string;
}

export interface Seo {
  title?: string;
  description?: string;
  focusKeyword?: string;
  secondaryKeywords?: string[];
  socialImage?: ImageData;
  noIndex?: boolean;
}

export type SocialPlatform = "instagram" | "tiktok" | "youtube" | "twitch" | "facebook" | "discord" | "x" | "email";

export interface SocialLink {
  platform: SocialPlatform;
  url: string;
  label?: string;
  handle?: string;
}

export interface Author {
  slug: string;
  name: string;
  role?: string;
  shortBio?: string;
  bio?: RichText;
  image?: ImageData;
  socials?: SocialLink[];
  /** Optional English name, role and bio for /en pages. */
  en?: { name?: string; role?: string; shortBio?: string };
}

export interface Category {
  slug: string;
  title: string;
  description?: string;
}

export interface Tag {
  slug: string;
  title: string;
}

export interface ArticleSummary {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  excerpt: string;
  image?: ImageData;
  category?: Category;
  tags: Tag[];
  authors: Author[];
  publishedAt: string;
  updatedAt?: string;
  readingTime: number;
  featured: boolean;
  isSample?: boolean;
  /** Greek content lives at the root URLs, English content under /en. */
  language: Locale;
}

export interface Article extends ArticleSummary {
  body: RichText;
  seo: Seo;
}

export type Platform =
  | "pc"
  | "ps5"
  | "ps4"
  | "xbox-series"
  | "xbox-one"
  | "switch"
  | "switch-2"
  | "steam-deck"
  | "mobile"
  | "vr";

/**
 * How a review is scored:
 * - framework: all six pillars scored (or justified N/A); final score is calculated.
 * - legacy: published before the framework; keeps its original single score, no breakdown.
 * - pending: neither, so no number is shown.
 */
export type ReviewScoring =
  | { kind: "framework"; final: number; breakdown: PillarScore[] }
  | { kind: "legacy"; final: number }
  | { kind: "pending" };

export interface ReviewSummary {
  id: string;
  slug: string;
  gameTitle: string;
  headline: string;
  summary: string;
  cover?: ImageData;
  image?: ImageData;
  scoring: ReviewScoring;
  platforms: Platform[];
  genres: string[];
  releaseDate?: string;
  publishedAt: string;
  updatedAt?: string;
  authors: Author[];
  featured: boolean;
  isSample?: boolean;
  language: Locale;
}

export type CopySource = keyof typeof COPY_SOURCE_LABELS;
export type ValueForMoney = keyof typeof VALUE_FOR_MONEY_LABELS;

export interface Review extends ReviewSummary {
  developer?: string;
  publisher?: string;
  /** Platforms the review was played on. Technical scores refer to these. */
  reviewedPlatforms: Platform[];
  buildVersion?: string;
  reviewDate?: string;
  testSetup?: string;
  copySource?: CopySource;
  copySourceNote?: string;
  /** The full review text, with inline images. The score card follows it. */
  body: RichText;
  pros: string[];
  cons: string[];
  verdict: string;
  whoShouldPlay?: string;
  valueForMoney?: { rating?: ValueForMoney; note?: string };
  videoUrl?: string;
  seo: Seo;
}

export type VideoPlatform = "youtube" | "instagram" | "tiktok" | "twitch";

export interface Video {
  id: string;
  title: string;
  platform: VideoPlatform;
  url: string;
  thumbnail?: ImageData;
  description?: string;
  category?: string;
  publishedAt?: string;
  featured: boolean;
  isSample?: boolean;
}

export type LivestreamStatus = "scheduled" | "completed" | "cancelled";

export interface Livestream {
  id: string;
  title: string;
  game?: string;
  description?: string;
  scheduledAt?: string;
  durationMinutes?: number;
  twitchUrl: string;
  vodUrl?: string;
  thumbnail?: ImageData;
  status: LivestreamStatus;
  isSample?: boolean;
}

export interface CtaLink {
  label: string;
  href: string;
}

export interface SiteSettings {
  siteName: string;
  tagline: string;
  description: string;
  contactEmail: string;
  businessEmail: string;
  twitchChannel: string;
  discordUrl?: string;
  announcement?: { text: string; href?: string };
}

export interface HomePage {
  heroKicker: string;
  heroTitle: string;
  heroText: string;
  heroImage?: ImageData;
  primaryCta: CtaLink;
  secondaryCta: CtaLink;
  featuredArticles: ArticleSummary[];
  featuredReviews: ReviewSummary[];
  featuredVideos: Video[];
  aboutTitle: string;
  aboutText: string;
  partnershipTitle: string;
  partnershipText: string;
}

export interface ContentPillar {
  title: string;
  description: string;
}

export interface AboutPage {
  title: string;
  intro: string;
  heroImage?: ImageData;
  story?: RichText;
  philosophy: ContentPillar[];
  contentCategories: ContentPillar[];
  achievements: { title: string; description?: string; year?: string }[];
  creators: Author[];
  gallery: ImageData[];
}

export interface Stat {
  label: string;
  value: string;
  platform?: SocialPlatform;
  note?: string;
  labelEn?: string;
  noteEn?: string;
}

export interface PartnershipsPage {
  title: string;
  intro: string;
  heroImage?: ImageData;
  audienceSummary?: string;
  audience: { label: string; value: string }[];
  capabilities: ContentPillar[];
  formats: ContentPillar[];
  campaigns: {
    title: string;
    brand?: string;
    description?: string;
    image?: ImageData;
    url?: string;
  }[];
  showRates: boolean;
  ratesNote?: string;
}

export interface PartnershipStats {
  stats: Stat[];
  source?: string;
  updatedAt?: string;
}

export interface MediaKit {
  url?: string;
  fileName?: string;
  updatedAt?: string;
  sizeBytes?: number;
}

export interface LegalPage {
  slug: string;
  title: string;
  summary?: string;
  body: RichText;
  updatedAt?: string;
  requiresLegalReview: boolean;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
