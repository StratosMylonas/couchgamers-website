import type { Dictionary } from "./el";

/** English UI strings. Pages without an English version link to the Greek page. */
export const en: Dictionary = {
  meta: {
    title: "CouchGamersGR — Gaming, entertainment & gaming culture",
    description:
      "CouchGamers is a Greek gaming creator duo: videos, Twitch livestreams, reviews and articles about gaming history and the games industry.",
    rss: "CouchGamersGR — Articles & Reviews",
  },
  a11y: {
    skipToContent: "Skip to content",
    newTab: "(opens in a new tab)",
    logoHome: "CouchGamersGR — Home",
  },
  nav: {
    main: [
      { href: "/articles", label: "Articles" },
      { href: "/reviews", label: "Reviews" },
      { href: "/videos", label: "Videos" },
      { href: "/live", label: "Live" },
      { href: "/en/about", label: "The team" },
      { href: "/en/partnerships", label: "Partnerships" },
    ],
    home: { href: "/en", label: "Home" },
    contact: { href: "/en/contact", label: "Contact" },
    partnerships: { href: "/en/partnerships", label: "Partnerships" },
    mainLabel: "Main navigation",
    mobileLabel: "Main navigation (mobile)",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    menuDialog: "Navigation menu",
    menu: "Menu",
  },
  header: {
    liveNow: (title: string) => `Live now on Twitch: ${title}`,
    streams: "Livestreams on Twitch",
  },
  language: {
    label: "Language",
    switchTo: "Διάβασε στα ελληνικά",
  },
  footer: {
    discordTitle: "Join our Discord",
    discordText: "Game talk, stream alerts and the CouchGamers community.",
    discordCta: "Join the server",
    columns: [
      {
        title: "Content",
        links: [
          { href: "/articles", label: "Articles" },
          { href: "/reviews", label: "Reviews" },
          { href: "/videos", label: "Videos" },
          { href: "/live", label: "Livestreams" },
        ],
      },
      {
        title: "CouchGamers",
        links: [
          { href: "/en/about", label: "About us" },
          { href: "/en/partnerships", label: "Partnerships" },
          { href: "/en/contact", label: "Contact" },
          { href: "/feed.xml", label: "RSS" },
        ],
      },
      {
        title: "Legal",
        links: [
          { href: "/en/privacy-policy", label: "Privacy policy" },
          { href: "/en/cookie-policy", label: "Cookie policy" },
          { href: "/en/terms", label: "Terms of use" },
        ],
      },
    ],
    rights: "All rights reserved.",
  },
  consent: {
    region: "Cookie settings",
    title: "Cookies & statistics",
    text: "Want to help us understand what people read most? With your consent we use Google Analytics for anonymous statistics. Without it, no tracking script is loaded.",
    more: "Learn more",
    moreHref: "/en/cookie-policy",
    accept: "Accept",
    reject: "Reject",
    settings: "Cookie settings",
  },
  share: {
    label: "Share",
    on: "Share on {network} (new tab)",
    copy: "Copy link",
    copyPrompt: "Copy link:",
    copied: "Link copied",
  },
  common: {
    breadcrumbHome: "Home",
    seeAll: "See all",
    sampleNoticeTitle: "Sample content",
    sampleNotice: (kind: "article" | "review") =>
      `This ${kind} is a sample created to showcase the site and can be replaced or deleted from Sanity Studio.`,
    by: "By",
    updated: "Updated",
    readingTime: (minutes: number) => `${minutes} min read`,
    author: "Author",
    aboutAuthors: "About the authors",
    review: "Review",
    featuredReview: "Featured review",
    lastUpdated: "Last updated",
  },
  score: {
    aria: (score: string, max: number) => `Score ${score} out of ${max}`,
    outOf: (max: number) => `out of ${max}`,
    pending: "Being scored",
    illustrative: "Illustrative",
    legacy: "Score from before the CouchGamers Review Framework",
    sampleValues: "Illustrative sample values",
    weighted: "Weighted average of 6 categories",
    breakdown: "Score breakdown",
    weightsAria: "Category weights",
    weightsTitle: "How much each category counts",
    breakdownNote: "Weighted average, rounded to the nearest 0.5; N/A categories don’t count.",
    howWeScore: "How we score",
  },
  legal: {
    draft: "This text is a draft and is under legal review. If you have any questions, please contact us.",
  },
};
