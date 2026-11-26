/**
 * Imports the bundled sample content into a Sanity dataset so it can be edited
 * (or deleted) from the Studio.
 *
 *   npm run seed            # writes to the dataset in .env.local
 *   npm run seed -- --dry   # prints what would be written
 *
 * Needs NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET and a
 * SANITY_API_WRITE_TOKEN (Editor token). The token is only read here, on your
 * machine — it is never bundled into the website.
 *
 * Safe to re-run: documents use deterministic ids and are created or replaced.
 * Every imported article/review/video is flagged `isSample: true`.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { createClient, type SanityDocumentStub } from "@sanity/client";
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
} from "../lib/content/sample-data";
import { DEFAULT_SOCIALS } from "../lib/site";
import type { ImageData, RichText } from "../types/content";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

const dry = process.argv.includes("--dry");
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
const token = process.env.SANITY_API_WRITE_TOKEN;

if (!projectId || (!token && !dry)) {
  console.error("Missing NEXT_PUBLIC_SANITY_PROJECT_ID or SANITY_API_WRITE_TOKEN (see .env.example).");
  process.exit(1);
}

const client = createClient({ projectId, dataset, token, apiVersion: "2025-10-01", useCdn: false });
const assetCache = new Map<string, string>();
let keyCounter = 0;
const key = () => `seed${(keyCounter++).toString(36)}`;

async function uploadAsset(kind: "image" | "file", publicPath: string, contentType?: string): Promise<string> {
  const cached = assetCache.get(publicPath);
  if (cached) return cached;
  const file = path.join(process.cwd(), "public", publicPath);
  if (dry) {
    assetCache.set(publicPath, `dry-${publicPath}`);
    return `dry-${publicPath}`;
  }
  const asset = await client.assets.upload(kind, readFileSync(file), { filename: path.basename(file), contentType });
  assetCache.set(publicPath, asset._id);
  return asset._id;
}

async function image(data: ImageData | undefined, withKey = false) {
  if (!data) return undefined;
  const ref = await uploadAsset("image", data.src);
  return {
    _type: "accessibleImage",
    ...(withKey ? { _key: key() } : {}),
    asset: { _type: "reference", _ref: ref },
    alt: data.alt,
    ...(data.caption ? { caption: data.caption } : {}),
    ...(data.credit ? { credit: data.credit } : {}),
    ...(data.hotspot ? { hotspot: { _type: "sanity.imageHotspot", x: data.hotspot.x, y: data.hotspot.y, width: 1, height: 1 } } : {}),
  };
}

const ref = (id: string, withKey = true) => ({ _type: "reference", _ref: id, ...(withKey ? { _key: key() } : {}) });
const keyed = <T extends object>(items: T[], type?: string) => items.map((i) => ({ ...(type ? { _type: type } : {}), _key: key(), ...i }));
const slug = (current: string) => ({ _type: "slug", current });
const body = (blocks: RichText) => blocks as unknown as Record<string, unknown>[];
/** Rich text whose inline images/galleries are uploaded and turned into asset references. */
async function bodyWithImages(blocks: RichText) {
  return Promise.all(
    body(blocks).map(async (block) => {
      if (block._type === "accessibleImage") return { ...(await image(block as unknown as ImageData)), _key: block._key };
      if (block._type === "gallery") {
        const images = (block.images as ImageData[]).map((i) => image(i, true));
        return { _type: "gallery", _key: block._key, images: await Promise.all(images) };
      }
      return block;
    }),
  );
}
const seo = (s: { title?: string; description?: string; focusKeyword?: string; secondaryKeywords?: string[] }) => ({ _type: "seo", ...s });

const ids = {
  author: (s: string) => `author-${s}`,
  category: (s: string) => `category-${s}`,
  tag: (s: string) => `tag-${s}`,
  article: (s: string) => `article-${s}`,
  review: (s: string) => `review-${s}`,
  video: (s: string) => `video-${s}`,
  livestream: (s: string) => `livestream-${s}`,
};

async function build(): Promise<SanityDocumentStub[]> {
  const docs: SanityDocumentStub[] = [];

  for (const a of sampleAuthors) {
    docs.push({
      _id: ids.author(a.slug),
      _type: "author",
      name: a.name,
      slug: slug(a.slug),
      role: a.role,
      shortBio: a.shortBio,
      image: await image(a.image),
      socials: keyed(a.socials ?? [], "socialLink"),
    });
  }
  sampleCategories.forEach((c, i) =>
    docs.push({ _id: ids.category(c.slug), _type: "category", title: c.title, slug: slug(c.slug), description: c.description, order: (i + 1) * 10 }),
  );
  sampleTags.forEach((t) => docs.push({ _id: ids.tag(t.slug), _type: "tag", title: t.title, slug: slug(t.slug) }));

  for (const a of sampleArticles) {
    docs.push({
      _id: ids.article(a.slug),
      _type: "article",
      title: a.title,
      slug: slug(a.slug),
      subtitle: a.subtitle,
      excerpt: a.excerpt,
      mainImage: await image(a.image),
      body: body(a.body),
      authors: a.authors.map((x) => ref(ids.author(x.slug))),
      category: a.category ? ref(ids.category(a.category.slug), false) : undefined,
      tags: a.tags.map((t) => ref(ids.tag(t.slug))),
      publishedAt: a.publishedAt,
      updatedAt: a.updatedAt,
      featured: a.featured,
      isSample: true,
      seo: seo(a.seo),
    });
  }

  for (const r of sampleReviews) {
    docs.push({
      _id: ids.review(r.slug),
      _type: "review",
      gameTitle: r.gameTitle,
      slug: slug(r.slug),
      headline: r.headline,
      summary: r.summary,
      cover: await image(r.cover),
      mainImage: await image(r.image),
      body: await bodyWithImages(r.body),
      pillars:
        r.scoring.kind === "framework"
          ? Object.fromEntries(r.scoring.breakdown.map((p) => [p.key, p.notApplicable ? { notApplicable: true } : { score: p.score }]))
          : undefined,
      videoUrl: r.videoUrl,
      developer: r.developer,
      publisher: r.publisher,
      releaseDate: r.releaseDate,
      platforms: r.platforms,
      reviewedPlatforms: r.reviewedPlatforms,
      buildVersion: r.buildVersion,
      reviewDate: r.reviewDate,
      testSetup: r.testSetup,
      copySource: r.copySource,
      copySourceNote: r.copySourceNote,
      genres: r.genres,
      pros: r.pros,
      cons: r.cons,
      verdict: r.verdict,
      whoShouldPlay: r.whoShouldPlay,
      ...(r.valueForMoney ? { valueForMoney: r.valueForMoney } : {}),
      authors: r.authors.map((x) => ref(ids.author(x.slug))),
      publishedAt: r.publishedAt,
      updatedAt: r.updatedAt,
      featured: r.featured,
      isSample: true,
      seo: seo(r.seo),
    });
  }

  for (const v of sampleVideos) {
    docs.push({
      _id: ids.video(v.id),
      _type: "video",
      title: v.title,
      platform: v.platform,
      url: v.url,
      thumbnail: await image(v.thumbnail),
      description: v.description,
      category: v.category,
      publishedAt: v.publishedAt,
      featured: v.featured,
      isSample: true,
    });
  }

  // Sample streams have no real dates, and inventing a schedule would be misleading,
  // so only streams with a date are imported (none by default).
  for (const s of sampleLivestreams.filter((l) => l.scheduledAt)) {
    docs.push({
      _id: ids.livestream(s.id),
      _type: "livestream",
      title: s.title,
      game: s.game,
      description: s.description,
      scheduledAt: s.scheduledAt,
      durationMinutes: s.durationMinutes,
      twitchUrl: s.twitchUrl,
      vodUrl: s.vodUrl,
      thumbnail: await image(s.thumbnail),
      status: s.status,
      isSample: true,
    });
  }

  docs.push({
    _id: "siteSettings",
    _type: "siteSettings",
    siteName: sampleSiteSettings.siteName,
    tagline: sampleSiteSettings.tagline,
    description: sampleSiteSettings.description,
    contactEmail: sampleSiteSettings.contactEmail,
    businessEmail: sampleSiteSettings.businessEmail,
    twitchChannel: sampleSiteSettings.twitchChannel,
  });
  docs.push({
    _id: "socialSettings",
    _type: "socialSettings",
    links: keyed(
      DEFAULT_SOCIALS.map(({ platform, url, handle }) => ({ platform, url, ...(handle ? { handle } : {}) })),
      "socialLink",
    ),
    discordInvite: sampleSiteSettings.discordUrl,
  });
  docs.push({
    _id: "homePage",
    _type: "homePage",
    heroKicker: sampleHomePage.heroKicker,
    heroTitle: sampleHomePage.heroTitle,
    heroText: sampleHomePage.heroText,
    primaryCta: { _type: "ctaLink", ...sampleHomePage.primaryCta },
    secondaryCta: { _type: "ctaLink", ...sampleHomePage.secondaryCta },
    aboutTitle: sampleHomePage.aboutTitle,
    aboutText: sampleHomePage.aboutText,
    partnershipTitle: sampleHomePage.partnershipTitle,
    partnershipText: sampleHomePage.partnershipText,
  });
  docs.push({
    _id: "aboutPage",
    _type: "aboutPage",
    title: sampleAboutPage.title,
    intro: sampleAboutPage.intro,
    heroImage: await image(sampleAboutPage.heroImage),
    creators: sampleAboutPage.creators.map((c) => ref(ids.author(c.slug))),
    philosophy: keyed(sampleAboutPage.philosophy, "pillar"),
    contentCategories: keyed(sampleAboutPage.contentCategories, "pillar"),
    gallery: await Promise.all(sampleAboutPage.gallery.map((g) => image(g, true))),
  });
  docs.push({
    _id: "partnershipsPage",
    _type: "partnershipsPage",
    title: samplePartnershipsPage.title,
    intro: samplePartnershipsPage.intro,
    heroImage: await image(samplePartnershipsPage.heroImage),
    audienceSummary: samplePartnershipsPage.audienceSummary,
    audience: keyed(samplePartnershipsPage.audience),
    capabilities: keyed(samplePartnershipsPage.capabilities, "pillar"),
    formats: keyed(samplePartnershipsPage.formats, "pillar"),
    showRates: false,
  });
  if (samplePartnershipStats.stats.length) {
    docs.push({
      _id: "partnershipStats",
      _type: "partnershipStats",
      stats: keyed(samplePartnershipStats.stats),
      source: samplePartnershipStats.source,
      updatedAt: samplePartnershipStats.updatedAt,
    });
  }
  if (sampleMediaKit.url) {
    const fileRef = await uploadAsset("file", sampleMediaKit.url, "application/pdf");
    docs.push({ _id: "mediaKit", _type: "mediaKit", file: { _type: "file", asset: { _type: "reference", _ref: fileRef } } });
  }
  for (const page of sampleLegalPages) {
    docs.push({
      _id: `legal-${page.slug}`,
      _type: "legalPage",
      title: page.title,
      pageKey: page.slug,
      summary: page.summary,
      body: body(page.body),
      updatedAt: page.updatedAt,
      requiresLegalReview: true,
    });
  }

  return docs.map((d) => Object.fromEntries(Object.entries(d).filter(([, v]) => v !== undefined)) as SanityDocumentStub);
}

const documents = await build();
const counts = documents.reduce<Record<string, number>>((acc, d) => ({ ...acc, [d._type]: (acc[d._type] ?? 0) + 1 }), {});
console.log(`${dry ? "[dry run] " : ""}${documents.length} documents → ${projectId}/${dataset}`);
console.table(counts);

if (!dry) {
  const tx = client.transaction();
  documents.forEach((d) => tx.createOrReplace(d as SanityDocumentStub & { _id: string }));
  await tx.commit({ visibility: "async" });
  console.log("Done. Open /studio to review the imported (sample) content.");
}
