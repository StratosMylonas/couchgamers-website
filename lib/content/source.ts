import type {
  AboutPage,
  Article,
  ArticleSummary,
  Author,
  Category,
  HomePage,
  LegalPage,
  Livestream,
  MediaKit,
  PartnershipStats,
  PartnershipsPage,
  Review,
  ReviewSummary,
  SiteSettings,
  SocialLink,
  Tag,
  Video,
} from "@/types/content";
import type { Locale } from "@/lib/i18n/config";

/** A singleton as stored: Greek fields at the top level, optional English copy under `en`. */
export type WithEnglish<T> = Partial<T> & { en?: Partial<T> };

/** Article summaries carry an extra search hint that never leaves the server. */
export type ArticleIndexEntry = ArticleSummary & { focusKeyword?: string };

export interface ContentSource {
  readonly kind: "sanity" | "sample";
  articleIndex(): Promise<ArticleIndexEntry[]>;
  article(slug: string): Promise<Article | null>;
  reviewIndex(): Promise<ReviewSummary[]>;
  review(slug: string): Promise<Review | null>;
  videos(): Promise<Video[]>;
  livestreams(): Promise<Livestream[]>;
  authors(): Promise<Author[]>;
  categories(): Promise<Category[]>;
  tags(): Promise<Tag[]>;
  siteSettings(): Promise<WithEnglish<SiteSettings> | null>;
  socials(): Promise<{ links: SocialLink[]; discordInvite?: string } | null>;
  /** Raw home page; featured lists may be empty (the caller fills in latest content). */
  homePage(): Promise<(WithEnglish<HomePage> & { featuredMixed?: (ArticleSummary | ReviewSummary)[] }) | null>;
  aboutPage(): Promise<WithEnglish<AboutPage> | null>;
  partnershipsPage(): Promise<WithEnglish<PartnershipsPage> | null>;
  partnershipStats(): Promise<PartnershipStats | null>;
  mediaKit(): Promise<MediaKit | null>;
  legalPage(key: string, language: Locale): Promise<LegalPage | null>;
}
