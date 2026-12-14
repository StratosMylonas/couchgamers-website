/**
 * Locales. Greek is the default and lives at the root URLs; English lives under /en.
 * Only the pages in TRANSLATED_PATHS (plus English articles/reviews) exist in English.
 * Pure TypeScript, safe for client components.
 */

export const LOCALES = ["el", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "el";

export const LOCALE_META: Record<Locale, { htmlLang: string; intl: string; og: string; label: string; short: string }> = {
  el: { htmlLang: "el", intl: "el-GR", og: "el_GR", label: "Ελληνικά", short: "ΕΛ" },
  en: { htmlLang: "en", intl: "en-GB", og: "en_GB", label: "English", short: "EN" },
};

export const EN_PREFIX = "/en";

/** Greek paths that also have an English version at /en + path. */
export const TRANSLATED_PATHS = [
  "/",
  "/about",
  "/partnerships",
  "/contact",
  "/reviews/methodology",
  "/privacy-policy",
  "/cookie-policy",
  "/terms",
] as const;

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/** Path for a locale: "/about" → "/en/about" in English; Greek paths are unchanged. */
export function localePath(locale: Locale, path = "/"): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (locale === DEFAULT_LOCALE) return clean;
  return clean === "/" ? EN_PREFIX : `${EN_PREFIX}${clean}`;
}

/** Splits a pathname into its locale and the locale-less path ("/en/about" → en, "/about"). */
export function splitLocale(pathname: string): { locale: Locale; path: string } {
  if (pathname === EN_PREFIX || pathname.startsWith(`${EN_PREFIX}/`)) {
    return { locale: "en", path: pathname.slice(EN_PREFIX.length) || "/" };
  }
  return { locale: DEFAULT_LOCALE, path: pathname || "/" };
}

export function hasTranslation(path: string): boolean {
  return (TRANSLATED_PATHS as readonly string[]).includes(path);
}

/**
 * Where the language switch leads from `pathname`: the same page in the other language
 * when it exists, otherwise that language's home page.
 */
export function switchPath(pathname: string, target: Locale): string {
  const { path } = splitLocale(pathname);
  return localePath(target, hasTranslation(path) ? path : "/");
}

/** hreflang alternates for a translated path; undefined for pages that exist in one language only. */
export function languageAlternates(path: string): Record<string, string> | undefined {
  if (!hasTranslation(path)) return undefined;
  return { el: localePath("el", path), en: localePath("en", path), "x-default": localePath("el", path) };
}
