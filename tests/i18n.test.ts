import { describe, expect, it } from "vitest";
import { hasTranslation, languageAlternates, localePath, splitLocale, switchPath } from "@/lib/i18n/config";
import { el } from "@/lib/i18n/dictionaries/el";
import { en } from "@/lib/i18n/dictionaries/en";
import { formatBytes, formatDate, formatScore, readingTimeLabel, scoreLabel } from "@/lib/format";
import { formatFinalScore } from "@/lib/reviews/framework";
import { validateContact } from "@/lib/contact";

const GREEK = /[\u0370-\u03FF]/;

describe("locale paths", () => {
  it("keeps Greek at the root and prefixes English with /en", () => {
    expect(localePath("el", "/about")).toBe("/about");
    expect(localePath("en", "/about")).toBe("/en/about");
    expect(localePath("en", "/")).toBe("/en");
    expect(localePath("en", "contact")).toBe("/en/contact");
  });

  it("splits a pathname into locale and path", () => {
    expect(splitLocale("/en")).toEqual({ locale: "en", path: "/" });
    expect(splitLocale("/en/reviews/methodology")).toEqual({ locale: "en", path: "/reviews/methodology" });
    expect(splitLocale("/articles/x")).toEqual({ locale: "el", path: "/articles/x" });
    // A Greek slug that merely starts with "en" is not English.
    expect(splitLocale("/english-games")).toEqual({ locale: "el", path: "/english-games" });
  });

  it("switches to the same page when it is translated, otherwise to the home page", () => {
    expect(switchPath("/partnerships", "en")).toBe("/en/partnerships");
    expect(switchPath("/en/partnerships", "el")).toBe("/partnerships");
    expect(switchPath("/articles/some-greek-article", "en")).toBe("/en");
    expect(switchPath("/en/articles/some-english-article", "el")).toBe("/");
  });

  it("only emits hreflang alternates for translated pages", () => {
    expect(hasTranslation("/terms")).toBe(true);
    expect(hasTranslation("/videos")).toBe(false);
    expect(languageAlternates("/about")).toEqual({ el: "/about", en: "/en/about", "x-default": "/about" });
    expect(languageAlternates("/videos")).toBeUndefined();
  });
});

describe("dictionaries", () => {
  const leaves = (value: unknown, path = ""): [string, unknown][] =>
    value && typeof value === "object"
      ? Object.entries(value).flatMap(([k, v]) => leaves(v, `${path}.${k}`))
      : [[path, value]];

  it("have the same keys in both languages", () => {
    // Menus can have different lengths per language; their item shape must match.
    const keys = (d: object) => [...new Set(leaves(d).map(([k]) => k.replace(/\.\d+(?=\.)/g, ".#")))].sort();
    expect(keys(en)).toEqual(keys(el));
  });

  it("keep Greek text out of the English dictionary, apart from the link back to Greek", () => {
    const greekInEnglish = leaves(en)
      .filter(([, v]) => typeof v === "string" && GREEK.test(v))
      .map(([k]) => k);
    expect(greekInEnglish.every((k) => k.startsWith(".language."))).toBe(true);
  });
});

describe("English formatting", () => {
  it("uses a decimal point and English labels", () => {
    expect(formatScore(7.5, "en")).toBe("7.5");
    expect(formatScore(7.5)).toBe("7,5");
    expect(formatFinalScore(8, "en")).toBe("8.0");
    expect(scoreLabel(9.5, "en")).toBe("Masterpiece");
    expect(readingTimeLabel(6, "en")).toBe("6 min read");
    expect(formatBytes(1_600_000, "en")).toBe("1.5 MB");
  });

  it("formats dates in English", () => {
    expect(formatDate("2026-03-05T12:00:00Z", "en")).toBe("5 March 2026");
    expect(GREEK.test(formatDate("2026-03-05T12:00:00Z", "el"))).toBe(true);
  });
});

describe("contact validation in English", () => {
  it("returns English field errors", () => {
    const result = validateContact({ name: "M", email: "nope", topic: "general", company: "", message: "short", consent: false }, "en");
    expect(result.success).toBe(false);
    if (result.success) return;
    for (const message of Object.values(result.fieldErrors)) expect(GREEK.test(message!)).toBe(false);
    expect(result.fieldErrors.name).toMatch(/name/i);
  });
});
