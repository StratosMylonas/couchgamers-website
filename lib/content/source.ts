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
  siteSettings(): Promise<Partial<SiteSettings> | null>;
  socials(): Promise<{ links: SocialLink[]; discordInvite?: string } | null>;
  /** Raw home page; featured lists may be empty (the caller fills in latest content). */
  homePage(): Promise<(Partial<HomePage> & { featuredMixed?: (ArticleSummary | ReviewSummary)[] }) | null>;
  aboutPage(): Promise<Partial<AboutPage> | null>;
  partnershipsPage(): Promise<Partial<PartnershipsPage> | null>;
  partnershipStats(): Promise<PartnershipStats | null>;
  mediaKit(): Promise<MediaKit | null>;
  legalPage(key: string): Promise<LegalPage | null>;
}
