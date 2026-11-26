import { describe, expect, it } from "vitest";
import { articleJsonLd, breadcrumbJsonLd, reviewJsonLd, videoJsonLd } from "@/lib/seo/jsonld";
import { buildMetadata, truncate } from "@/lib/seo/metadata";
import { buildHref, pageParam, param } from "@/lib/params";
import { sampleArticles, sampleReviews } from "@/lib/content/sample-data";
import type { Review, Video } from "@/types/content";

describe("JSON-LD", () => {
  it("never emits a rating for sample reviews", () => {
    const sample = sampleReviews[0]!;
    const json = reviewJsonLd(sample);
    expect(json["@type"]).toBe("Article");
    expect(json).not.toHaveProperty("reviewRating");
  });

  it("emits Review + VideoGame with the calculated score and pros/cons for real reviews, without invented offers", () => {
    const real: Review = { ...sampleReviews[0]!, isSample: false };
    expect(real.scoring.kind).toBe("framework");
    const json = reviewJsonLd(real);
    expect(json).toMatchObject({
      "@type": "Review",
      reviewRating: { ratingValue: 8, bestRating: 10, worstRating: 0 },
      itemReviewed: { "@type": "VideoGame" },
      positiveNotes: { "@type": "ItemList", itemListElement: [{ position: 1, name: real.pros[0] }, { position: 2 }] },
      negativeNotes: { "@type": "ItemList" },
    });
    expect(json.itemReviewed).not.toHaveProperty("offers");
    expect(json.itemReviewed).not.toHaveProperty("aggregateRating");
  });

  it("keeps the original rating for legacy reviews and emits none while scoring is pending", () => {
    const base: Review = { ...sampleReviews[0]!, isSample: false };
    expect(reviewJsonLd({ ...base, scoring: { kind: "legacy", final: 8.5 } })).toMatchObject({ "@type": "Review", reviewRating: { ratingValue: 8.5 } });
    const pending = reviewJsonLd({ ...base, scoring: { kind: "pending" } });
    expect(pending["@type"]).toBe("Article");
    expect(pending).not.toHaveProperty("reviewRating");
  });

  it("uses real authors and dates for articles", () => {
    const a = sampleArticles[0]!;
    const json = articleJsonLd(a);
    expect(json).toMatchObject({ datePublished: a.publishedAt, inLanguage: "el-GR" });
    expect(json.author).toHaveLength(a.authors.length);
  });

  it("only emits VideoObject for non-sample videos with embed, thumbnail and date", () => {
    const base: Video = { id: "1", title: "T", platform: "youtube", url: "https://youtu.be/dQw4w9WgXcQ", featured: false };
    expect(videoJsonLd([base])).toHaveLength(0);
    expect(videoJsonLd([{ ...base, publishedAt: "2026-01-01T10:00:00Z" }])).toHaveLength(1);
    expect(videoJsonLd([{ ...base, publishedAt: "2026-01-01T10:00:00Z", isSample: true }])).toHaveLength(0);
    expect(videoJsonLd([{ ...base, url: "https://www.youtube.com/@couchgamersgr", publishedAt: "2026-01-01" }])).toHaveLength(0);
  });

  it("numbers breadcrumb positions from 1 with absolute URLs", () => {
    const json = breadcrumbJsonLd([{ name: "Αρχική", href: "/" }, { name: "Άρθρα", href: "/articles" }]);
    expect(json).toMatchObject({
      itemListElement: [{ position: 1 }, { position: 2, item: expect.stringMatching(/^https?:\/\/.+\/articles$/) }],
    });
  });
});

describe("metadata", () => {
  it("sets canonical, OG locale and noindex correctly", () => {
    const m = buildMetadata({ title: "Τεστ", description: "Περιγραφή", path: "/articles", noIndex: true });
    expect(String(m.alternates?.canonical)).toMatch(/\/articles$/);
    expect((m.openGraph as Record<string, unknown>).locale).toBe("el_GR");
    expect(m.robots).toEqual({ index: false, follow: true });
  });

  it("truncates descriptions on word boundaries", () => {
    const t = truncate("λέξη ".repeat(100), 50);
    expect(t.length).toBeLessThanOrEqual(50);
    expect(t.endsWith("…")).toBe(true);
  });
});

describe("params", () => {
  it("reads and sanitises search params", () => {
    expect(param({ q: ["  steam ", "x"] }, "q")).toBe("steam");
    expect(param({ q: "   " }, "q")).toBeUndefined();
    expect(pageParam({ page: "-3" })).toBe(1);
    expect(pageParam({ page: "2.7" })).toBe(2);
  });

  it("builds hrefs without empty values or page=1", () => {
    expect(buildHref("/reviews", { q: "", page: 1, sort: "score-desc" })).toBe("/reviews?sort=score-desc");
    expect(buildHref("/articles", { page: 3 })).toBe("/articles?page=3");
  });
});
