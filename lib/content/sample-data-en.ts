/**
 * ENGLISH DEFAULTS — the English copy shown on /en pages until the matching English
 * fields are filled in Sanity. Anything without an English version is shown in Greek.
 *
 * Legal pages are translations of the Greek drafts and require professional legal review.
 */
import type { AboutPage, Author, HomePage, ImageData, LegalPage, PartnershipsPage, SiteSettings } from "@/types/content";
import { pt } from "./pt";

const social = (platform: string, name: string, alt: string, portrait = false, extra: Partial<ImageData> = {}): ImageData => ({
  src: `/images/social/${platform}/${name}.jpg`,
  width: portrait ? 720 : 1280,
  height: portrait ? 1280 : 720,
  alt,
  ...extra,
});

export const englishSiteSettings: Pick<SiteSettings, "tagline" | "description"> = {
  tagline: "Gaming, entertainment and gaming culture from our couch",
  description:
    "CouchGamers is a Greek gaming creator duo: videos, Twitch livestreams, reviews and articles about gaming history and the games industry.",
};

export const englishHomePage: Pick<
  HomePage,
  "heroKicker" | "heroTitle" | "heroText" | "primaryCta" | "secondaryCta" | "aboutTitle" | "aboutText" | "partnershipTitle" | "partnershipText"
> = {
  heroKicker: "Greek Digital Entertainment Duo",
  heroTitle: "Gaming, entertainment and everything around the games.",
  heroText:
    "We’re Stratos and Karmelina. We play, talk and write about games from our couch — in videos, livestreams and articles, with humour and an opinion. Our channels are in Greek.",
  primaryCta: { label: "Meet the team", href: "/en/about" },
  secondaryCta: { label: "Partner with us", href: "/en/partnerships" },
  aboutTitle: "Two people, one couch, all of gaming",
  aboutText:
    "CouchGamers is a Greek digital entertainment brand centred on gaming. We combine livestreams, short-form content and articles with personality, humour and respect for the people who play.",
  partnershipTitle: "Want to talk about your next launch?",
  partnershipText:
    "We work with publishers, hardware brands and agencies on campaigns across Instagram, TikTok, YouTube, Twitch and Facebook, for a Greek audience.",
};

/** English name, role and bio of the creators, used when the author's English fields are empty. */
export const englishAuthors: Record<string, Required<NonNullable<Author["en"]>> & { imageAlt?: string }> = {
  stratos: {
    name: "Stratos",
    role: "Co-founder · Creator",
    shortBio:
      "One half of CouchGamers. In front of the camera, on stream and behind many of the site’s articles — with a soft spot for hardware, retro games and awkward questions about the industry.",
    imageAlt: "Stratos of CouchGamers in the studio",
  },
  karmelina: {
    name: "Karmelina",
    role: "Co-founder · Creator",
    shortBio:
      "The other half of CouchGamers. She sets the pace on the livestreams, brings the reactions to horror games and an opinion that doesn’t mince words.",
    imageAlt: "Karmelina of CouchGamers mid-conversation",
  },
};

export const englishAboutPage: Pick<AboutPage, "title" | "intro" | "heroImage" | "philosophy" | "contentCategories" | "gallery"> = {
  title: "Who CouchGamers are",
  intro:
    "CouchGamers is a Greek digital entertainment duo centred on gaming: livestreams, short-form content and interactive digital shows. We focus on content with personality and a steady presence on Instagram, Twitch, TikTok, YouTube and Facebook. Our content is in Greek.",
  heroImage: social("twitch", "gta-6", "Stratos and Karmelina waving in front of GTA VI artwork"),
  philosophy: [
    { title: "Personality first", description: "We’re not a news portal. We say what we think and laugh at the games and at ourselves." },
    { title: "Respect for players", description: "Honest opinions, clearly labelled partnerships, no clickbait the video can’t back up." },
    { title: "Community, not audience", description: "The chat, the comments and the Discord are part of the show — not something we just read." },
  ],
  contentCategories: [
    { title: "Livestreams", description: "Co-op, horror, new releases and lots of conversation on Twitch." },
    { title: "Short-form", description: "Reels and TikToks about whatever the gaming internet is talking about." },
    { title: "Opinion & industry", description: "What companies’ decisions mean for the people who play." },
    { title: "Gaming history", description: "The games and consoles we grew up with." },
    { title: "Reviews", description: "Reviews with a clear score and the reasoning behind it." },
    { title: "Tech", description: "Hardware, setups and gadgets — tested on the couch." },
  ],
  gallery: [
    social("youtube", "roadtrip-2025-final", "Karmelina and Stratos on a road trip"),
    social("twitch", "how-to-fish", "Stratos and Karmelina fishing on stream"),
    social("twitch", "low-budget-repairs", "CouchGamers in the livestream studio"),
  ],
};

export const englishPartnershipsPage: Pick<
  PartnershipsPage,
  "title" | "intro" | "heroImage" | "audienceSummary" | "audience" | "capabilities" | "formats" | "ratesNote"
> = {
  title: "Let’s build something together",
  intro:
    "CouchGamers is a fast-growing Greek digital entertainment brand specialising in live gaming, short-form content and interactive shows. We’re building an engaged Greek audience that takes part across every platform.",
  heroImage: social("twitch", "how-to-fish", "Stratos and Karmelina on a livestream with fishing rods"),
  audienceSummary: "A Greek audience interested in gaming and pop culture, mostly aged 18–44.",
  audience: [
    { label: "Country", value: "Greece" },
    { label: "25–34", value: "40%" },
    { label: "18–24", value: "21%" },
    { label: "35–44", value: "19%" },
    { label: "Interests", value: "Gaming & Pop Culture" },
  ],
  capabilities: [
    { title: "Live gaming", description: "Livestreams with real-time interaction with the chat and the community." },
    { title: "Short-form storytelling", description: "Reels and TikToks written, shot and edited in-house." },
    { title: "Long-form video", description: "YouTube videos, hardware showcases and vlogs." },
    { title: "Editorial", description: "Articles and reviews on couchgamers.gr with clear sponsorship labelling." },
  ],
  formats: [
    { title: "Sponsored short-form videos", description: "Reels and TikToks for launches, products and services." },
    { title: "Instagram & TikTok campaigns", description: "Content series on a coordinated posting schedule." },
    { title: "YouTube integrations", description: "Integrations inside our regular videos." },
    { title: "Dedicated YouTube videos", description: "A full video built around your product or game." },
    { title: "Twitch activations", description: "Sponsored streams, gameplay sessions and giveaways." },
    { title: "Product reviews", description: "Honest testing of hardware and peripherals." },
    { title: "Multi-platform campaigns", description: "All our channels combined for maximum reach." },
    { title: "Game launch campaigns", description: "Teasers, launch streams and follow-up content." },
  ],
  ratesNote: undefined,
};

// ---------------------------------------------------------------------------
// Legal (translated drafts — require professional legal review)
// ---------------------------------------------------------------------------

export const englishLegalPages: LegalPage[] = [
  {
    slug: "privacy-policy",
    title: "Privacy policy",
    summary: "How we collect and use the personal data of visitors to couchgamers.gr.",
    updatedAt: "2026-11-26",
    requiresLegalReview: true,
    body: pt([
      ["h2", "Who we are"],
      "The data controller for couchgamers.gr is CouchGamersGR. For any matter concerning your data you can contact us at couchgamersgr@gmail.com.",
      ["h2", "What data we collect"],
      [
        "ul",
        [
          "**Contact form:** your name, email, topic and message. We use them only to reply to you.",
          "**Technical data:** your IP address is used temporarily to protect against spam and abuse (rate limiting) and is not stored permanently by us.",
          "**Analytics:** only if you give consent, we use Google Analytics 4 for anonymous traffic statistics.",
        ],
      ],
      ["h2", "Legal basis"],
      "We process contact-form data on the basis of our legitimate interest in replying to the requests you send us, and analytics data only with your consent (Article 6 GDPR).",
      ["h2", "Third-party providers"],
      "To run the site we use providers such as Vercel (hosting), Sanity (content management), the email provider behind the contact form and, optionally, Cloudflare Turnstile (spam protection). Embedded content from YouTube, Twitch, TikTok and Instagram only loads when you activate it with a click, at which point the privacy policies of those platforms apply.",
      ["h2", "Retention"],
      "Contact-form messages are kept in our inbox for as long as the conversation requires and are deleted when no longer needed.",
      ["h2", "Your rights"],
      "You have the right of access, rectification, erasure, restriction, portability and objection, as well as the right to lodge a complaint with the Hellenic Data Protection Authority (www.dpa.gr).",
    ]),
  },
  {
    slug: "cookie-policy",
    title: "Cookie policy",
    summary: "Which cookies and similar technologies couchgamers.gr uses.",
    updatedAt: "2026-11-26",
    requiresLegalReview: true,
    body: pt([
      ["h2", "Essential"],
      "The site works without cookies for regular visitors. Your analytics choice is stored in your browser (localStorage) so that we don’t ask you again.",
      ["h2", "Analytics (with consent)"],
      "If enabled and you accept, Google Analytics 4 sets cookies (e.g. _ga) to measure traffic. You can change your choice at any time from the “Cookie settings” link at the bottom of the page.",
      ["h2", "Embedded content"],
      "Videos and the Twitch player only load when you press play. From that moment the platforms (YouTube via youtube-nocookie.com, Twitch, TikTok, Instagram) may set their own cookies.",
      ["h2", "Spam protection"],
      "If Cloudflare Turnstile is active on the contact form, Cloudflare may process technical data to confirm that you are not a bot.",
    ]),
  },
  {
    slug: "terms",
    title: "Terms of use",
    summary: "The terms under which you may use couchgamers.gr.",
    updatedAt: "2026-11-26",
    requiresLegalReview: true,
    body: pt([
      ["h2", "Intellectual property"],
      "The text, videos, logos and other original content of the site belong to CouchGamersGR. Game names, logos and images belong to their respective owners and are used for commentary and criticism.",
      ["h2", "Opinions and reviews"],
      "Reviews and opinion articles express the personal views of their authors. Sponsored partnerships are always clearly labelled.",
      ["h2", "Links to third parties"],
      "The site contains links to and embeds from third-party platforms. We are not responsible for their content or policies.",
      ["h2", "Changes"],
      "We may update these terms. The date of the latest update is shown at the top of the page.",
    ]),
  },
];
