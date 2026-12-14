import type { ContentSource } from "./source";
import {
  sampleAboutPage,
  sampleArticles,
  sampleAuthors,
  sampleCategories,
  sampleHomePage,
  sampleLegalPages,
  sampleLivestreams,
  sampleMediaKit,
  samplePartnershipStats,
  samplePartnershipsPage,
  sampleReviews,
  sampleSiteSettings,
  sampleTags,
  sampleVideos,
} from "./sample-data";
import { englishLegalPages } from "./sample-data-en";
import { toArticleSummary, toReviewSummary } from "./summaries";
import { readingTime } from "@/lib/format";
import { DEFAULT_SOCIALS } from "@/lib/site";

const byDateDesc = <T extends { publishedAt: string }>(a: T, b: T) => b.publishedAt.localeCompare(a.publishedAt);

export const sampleSource: ContentSource = {
  kind: "sample",
  async articleIndex() {
    return sampleArticles
      .map((a) => ({ ...toArticleSummary(a), readingTime: readingTime(a.body), focusKeyword: a.seo.focusKeyword }))
      .sort(byDateDesc);
  },
  async article(slug) {
    const a = sampleArticles.find((x) => x.slug === slug);
    return a ? { ...a, readingTime: readingTime(a.body) } : null;
  },
  async reviewIndex() {
    return sampleReviews.map(toReviewSummary).sort(byDateDesc);
  },
  async review(slug) {
    return sampleReviews.find((x) => x.slug === slug) ?? null;
  },
  async videos() {
    return sampleVideos;
  },
  async livestreams() {
    return sampleLivestreams;
  },
  async authors() {
    return sampleAuthors;
  },
  async categories() {
    return sampleCategories;
  },
  async tags() {
    return sampleTags;
  },
  async siteSettings() {
    return sampleSiteSettings;
  },
  async socials() {
    return { links: DEFAULT_SOCIALS, discordInvite: sampleSiteSettings.discordUrl };
  },
  async homePage() {
    return sampleHomePage;
  },
  async aboutPage() {
    return sampleAboutPage;
  },
  async partnershipsPage() {
    return samplePartnershipsPage;
  },
  async partnershipStats() {
    return samplePartnershipStats;
  },
  async mediaKit() {
    return sampleMediaKit;
  },
  async legalPage(key, language) {
    return (language === "en" ? englishLegalPages : sampleLegalPages).find((p) => p.slug === key) ?? null;
  },
};
