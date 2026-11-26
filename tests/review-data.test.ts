import { describe, expect, it } from "vitest";
import { mapReviewSummary } from "@/lib/content/source-sanity";
import { sampleReviews } from "@/lib/content/sample-data";
import { PILLAR_KEYS } from "@/lib/reviews/framework";
import { REVIEW_QUERY, REVIEW_SUMMARIES_QUERY } from "@/sanity/lib/queries";

const rawSummary = {
  id: "r1",
  slug: "old-review",
  gameTitle: "Old Game",
  headline: "Old Game review",
  summary: "…",
  publishedAt: "2025-01-01T10:00:00Z",
};

describe("Sanity review mapping", () => {
  it("keeps pre-framework reviews (legacy score) instead of dropping them", () => {
    const summary = mapReviewSummary({ ...rawSummary, legacyScore: 8.5, pillarScores: {} });
    expect(summary?.scoring).toEqual({ kind: "legacy", final: 8.5 });
    expect(summary?.slug).toBe("old-review");
  });

  it("keeps reviews with no score at all as pending, so their URL keeps working", () => {
    expect(mapReviewSummary({ ...rawSummary })?.scoring).toEqual({ kind: "pending" });
  });

  it("calculates the final score from pillar scores", () => {
    const pillarScores = Object.fromEntries(PILLAR_KEYS.map((k) => [k, { score: 8 }]));
    expect(mapReviewSummary({ ...rawSummary, pillarScores, legacyScore: 5 })?.scoring).toMatchObject({ kind: "framework", final: 8 });
  });

  it("never accepts N/A for Gameplay, even if stored", () => {
    const pillarScores = { ...Object.fromEntries(PILLAR_KEYS.map((k) => [k, { score: 8 }])), gameplay: { notApplicable: true } };
    expect(mapReviewSummary({ ...rawSummary, pillarScores })?.scoring).toEqual({ kind: "pending" });
  });
});

describe("queries", () => {
  it("fetch pillar scores (cards and score card) and the full text with images", () => {
    for (const k of PILLAR_KEYS) expect(REVIEW_SUMMARIES_QUERY).toContain(`pillars.${k}{ score, notApplicable }`);
    expect(REVIEW_SUMMARIES_QUERY).toContain('"legacyScore": score');
    expect(REVIEW_QUERY).toContain('_type == "accessibleImage"');
    expect(REVIEW_QUERY).toMatch(/\bbody\[\]/);
    expect(REVIEW_QUERY).not.toContain("gallery[]");
    expect(REVIEW_QUERY).toContain("videoUrl");
  });
});

describe("sample review", () => {
  it("is one text with photos, labelled as sample, keeps its URL and scores all six categories", () => {
    const r = sampleReviews[0]!;
    expect(r.slug).toBe("still-wakes-the-deep-review");
    expect(r.isSample).toBe(true);
    expect(r.body.some((b) => b._type === "accessibleImage")).toBe(true);
    expect(r.scoring).toMatchObject({ kind: "framework", final: 8 });
    if (r.scoring.kind === "framework") expect(r.scoring.breakdown.map((p) => p.key)).toEqual([...PILLAR_KEYS]);
  });
});
