import { defineQuery } from "next-sanity";
import { PILLAR_KEYS } from "@/lib/reviews/framework";

const image = /* groq */ `{
  "src": asset->url,
  "width": asset->metadata.dimensions.width,
  "height": asset->metadata.dimensions.height,
  "lqip": asset->metadata.lqip,
  alt, caption, credit, hotspot
}`;

const author = /* groq */ `{
  name, "slug": slug.current, role, shortBio, en, "image": image${image}, socials
}`;

const taxonomy = /* groq */ `{ title, "slug": slug.current, description }`;

/** Portable Text with references expanded (inline images, internal links). */
const richText = (field: string) => /* groq */ `${field}[]{
  ...,
  _type == "accessibleImage" => ${image},
  _type == "gallery" => { ..., "images": images[]${image} },
  markDefs[]{
    ...,
    _type == "internalLink" => { ..., "refType": reference->_type, "slug": reference->slug.current, "language": reference->language }
  }
}`;
const body = richText("body");

const pillarScores = PILLAR_KEYS.map((k) => `"${k}": pillars.${k}{ score, notApplicable }`).join(",\n  ");

const seo = /* groq */ `seo{ title, description, focusKeyword, secondaryKeywords, noIndex, "socialImage": socialImage${image} }`;

export const articleSummaryFields = /* groq */ `
  "id": _id,
  title,
  "slug": slug.current,
  subtitle,
  excerpt,
  "image": mainImage${image},
  "category": category->${taxonomy},
  "tags": coalesce(tags[]->${taxonomy}, []),
  "authors": coalesce(authors[]->${author}, []),
  publishedAt,
  updatedAt,
  "wordCount": length(string::split(pt::text(body), " ")),
  "featured": coalesce(featured, false),
  isSample,
  "language": coalesce(language, "el"),
  "focusKeyword": seo.focusKeyword
`;

export const reviewSummaryFields = /* groq */ `
  "id": _id,
  gameTitle,
  "slug": slug.current,
  headline,
  summary,
  "cover": cover${image},
  "image": mainImage${image},
  "legacyScore": score,
  "pillarScores": {
  ${pillarScores}
  },
  "platforms": coalesce(platforms, []),
  "genres": coalesce(genres, []),
  releaseDate,
  publishedAt,
  updatedAt,
  "authors": coalesce(authors[]->${author}, []),
  "featured": coalesce(featured, false),
  isSample,
  "language": coalesce(language, "el")
`;

const videoFields = /* groq */ `
  "id": _id, title, platform, url, "thumbnail": thumbnail${image}, description, category, publishedAt,
  "featured": coalesce(featured, false), isSample
`;

export const ARTICLE_SUMMARIES_QUERY = defineQuery(`
  *[_type == "article" && defined(slug.current) && defined(publishedAt) && publishedAt <= now()]
    | order(publishedAt desc) { ${articleSummaryFields} }
`);

export const ARTICLE_QUERY = defineQuery(`
  *[_type == "article" && slug.current == $slug][0]{
    ${articleSummaryFields},
    ${body},
    ${seo}
  }
`);

export const REVIEW_SUMMARIES_QUERY = defineQuery(`
  *[_type == "review" && defined(slug.current) && defined(publishedAt) && publishedAt <= now()]
    | order(publishedAt desc) { ${reviewSummaryFields} }
`);

export const REVIEW_QUERY = defineQuery(`
  *[_type == "review" && slug.current == $slug][0]{
    ${reviewSummaryFields},
    developer, publisher, reviewedOn,
    "reviewedPlatforms": coalesce(reviewedPlatforms, []),
    buildVersion, reviewDate, testSetup, copySource, copySourceNote,
    ${body},
    "pros": coalesce(pros, []),
    "cons": coalesce(cons, []),
    verdict, whoShouldPlay,
    "valueForMoney": valueForMoney{ rating, note },
    videoUrl,
    ${seo}
  }
`);

export const VIDEOS_QUERY = defineQuery(`
  *[_type == "video" && defined(url)] | order(coalesce(publishedAt, _createdAt) desc) { ${videoFields} }
`);

export const LIVESTREAMS_QUERY = defineQuery(`
  *[_type == "livestream" && defined(scheduledAt)] | order(scheduledAt asc) {
    "id": _id, title, game, description, scheduledAt, durationMinutes, twitchUrl, vodUrl,
    "thumbnail": thumbnail${image}, status, isSample
  }
`);

export const AUTHORS_QUERY = defineQuery(`*[_type == "author" && defined(slug.current)] | order(name asc) { ..., "slug": slug.current, "image": image${image}, bio }`);
export const CATEGORIES_QUERY = defineQuery(`*[_type == "category" && defined(slug.current)] | order(order asc, title asc) ${taxonomy}`);
export const TAGS_QUERY = defineQuery(`*[_type == "tag" && defined(slug.current)] | order(title asc) ${taxonomy}`);

export const SITE_SETTINGS_QUERY = defineQuery(`*[_type == "siteSettings"][0]`);
export const SOCIAL_SETTINGS_QUERY = defineQuery(`*[_type == "socialSettings"][0]{ links, discordInvite }`);

export const HOME_PAGE_QUERY = defineQuery(`
  *[_type == "homePage"][0]{
    heroKicker, heroTitle, heroText, "heroImage": heroImage${image}, primaryCta, secondaryCta,
    aboutTitle, aboutText, partnershipTitle, partnershipText, en,
    "featuredArticles": coalesce(featuredArticles[]->{
      _type,
      _type == "article" => { ${articleSummaryFields} },
      _type == "review" => { ${reviewSummaryFields} }
    }, []),
    "featuredReviews": coalesce(featuredReviews[]->{ ${reviewSummaryFields} }, []),
    "featuredVideos": coalesce(featuredVideos[]->{ ${videoFields} }, [])
  }
`);

export const ABOUT_PAGE_QUERY = defineQuery(`
  *[_type == "aboutPage"][0]{
    title, intro, "heroImage": heroImage${image}, story, en,
    "creators": coalesce(creators[]->{ ..., "slug": slug.current, "image": image${image}, bio }, []),
    "philosophy": coalesce(philosophy, []),
    "contentCategories": coalesce(contentCategories, []),
    "achievements": coalesce(achievements, []),
    "gallery": coalesce(gallery[]${image}, [])
  }
`);

export const PARTNERSHIPS_PAGE_QUERY = defineQuery(`
  *[_type == "partnershipsPage"][0]{
    title, intro, "heroImage": heroImage${image}, audienceSummary,
    "audience": coalesce(audience, []),
    "capabilities": coalesce(capabilities, []),
    "formats": coalesce(formats, []),
    "campaigns": coalesce(campaigns[]{ title, brand, description, url, "image": image${image} }, []),
    "showRates": coalesce(showRates, false),
    ratesNote, en
  }
`);

export const PARTNERSHIP_STATS_QUERY = defineQuery(`*[_type == "partnershipStats"][0]{ "stats": coalesce(stats, []), source, updatedAt }`);

export const MEDIA_KIT_QUERY = defineQuery(`
  *[_type == "mediaKit"][0]{ "url": file.asset->url, "fileName": file.asset->originalFilename, "sizeBytes": file.asset->size, updatedAt }
`);

export const LEGAL_PAGE_QUERY = defineQuery(`
  *[_type == "legalPage" && pageKey == $key && coalesce(language, "el") == $language][0]{ title, "slug": pageKey, summary, ${body}, updatedAt, "requiresLegalReview": coalesce(requiresLegalReview, true) }
`);
