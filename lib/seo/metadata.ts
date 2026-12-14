import type { Metadata } from "next";
import type { ImageData } from "@/types/content";
import { DEFAULT_OG_IMAGE, SITE_NAME, absoluteUrl } from "@/lib/site";
import { LOCALE_META, languageAlternates, splitLocale } from "@/lib/i18n/config";

interface BuildOptions {
  title: string;
  description: string;
  path: string;
  image?: ImageData;
  type?: "website" | "article" | "profile";
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  section?: string;
  tags?: string[];
  keywords?: string[];
  noIndex?: boolean;
  /** Use the title as-is, without the "| CouchGamersGR" template. */
  absoluteTitle?: boolean;
}

/** hreflang links for pages that exist in both languages; the locale is read from the path. */
function alternatesFor(path: string) {
  const languages = languageAlternates(splitLocale(path).path);
  return languages ? Object.fromEntries(Object.entries(languages).map(([lang, href]) => [lang, absoluteUrl(href)])) : undefined;
}

export function truncate(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), max - 20))}…`;
}

export function buildMetadata(opts: BuildOptions): Metadata {
  const url = absoluteUrl(opts.path);
  const description = truncate(opts.description);
  const locale = LOCALE_META[splitLocale(opts.path).locale].og;
  const images = opts.image
    ? [{ url: opts.image.src, width: opts.image.width, height: opts.image.height, alt: opts.image.alt }]
    : [{ url: absoluteUrl(DEFAULT_OG_IMAGE.url), width: DEFAULT_OG_IMAGE.width, height: DEFAULT_OG_IMAGE.height, alt: SITE_NAME }];

  const openGraph: Metadata["openGraph"] =
    opts.type === "article"
      ? {
          type: "article",
          url,
          title: opts.title,
          description,
          siteName: SITE_NAME,
          locale,
          images,
          publishedTime: opts.publishedTime,
          modifiedTime: opts.modifiedTime ?? opts.publishedTime,
          authors: opts.authors,
          section: opts.section,
          tags: opts.tags,
        }
      : { type: opts.type === "profile" ? "profile" : "website", url, title: opts.title, description, siteName: SITE_NAME, locale, images };

  return {
    title: opts.absoluteTitle ? { absolute: opts.title } : opts.title,
    description,
    keywords: opts.keywords?.length ? opts.keywords : undefined,
    alternates: { canonical: url, languages: alternatesFor(opts.path) },
    openGraph,
    twitter: { card: "summary_large_image", title: opts.title, description, images: images.map((i) => i.url) },
    robots: opts.noIndex ? { index: false, follow: true } : undefined,
  };
}
