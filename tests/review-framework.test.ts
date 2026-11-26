import { describe, expect, it } from "vitest";
import {
  NEEDS_SCORING_FILTER,
  PILLARS,
  PILLAR_KEYS,
  REVIEW_SECTIONS,
  SCORE_OPTIONS,
  calculateFinalScore,
  evaluateScores,
  formatCategoryScore,
  formatFinalScore,
  isValidCategoryScore,
  scoreClass,
  validatePillar,
  type PillarScoresInput,
} from "@/lib/reviews/framework";
import { compareByScore, resolveScoring } from "@/lib/reviews/scoring";

const all = (score: number): PillarScoresInput => Object.fromEntries(PILLAR_KEYS.map((k) => [k, { score }]));

describe("framework definition", () => {
  it("has six pillars with the official fixed weights, adding up to 100%", () => {
    expect(PILLARS.map((p) => [p.key, p.weight])).toEqual([
      ["gameplay", 25],
      ["story", 15],
      ["visuals", 15],
      ["audio", 10],
      ["content", 20],
      ["technical", 15],
    ]);
    expect(PILLARS.reduce((sum, p) => sum + p.weight, 0)).toBe(100);
  });

  it("never allows N/A for Gameplay or Technical Performance", () => {
    expect(PILLARS.filter((p) => !p.allowNotApplicable).map((p) => p.key)).toEqual(["gameplay", "technical"]);
  });

  it("uses the same nine sections, in order, for written and video reviews", () => {
    expect(REVIEW_SECTIONS.map((s) => s.key)).toEqual(["hook", "game", ...PILLAR_KEYS, "verdict"]);
    for (const s of REVIEW_SECTIONS) {
      expect(s.written).toBeTruthy();
      expect(s.video).toBeTruthy();
    }
  });

  it("offers category scores 0–10 in steps of 0.5", () => {
    expect(SCORE_OPTIONS).toHaveLength(21);
    expect(SCORE_OPTIONS[1]).toBe(0.5);
    expect(SCORE_OPTIONS.at(-1)).toBe(10);
  });
});

describe("weighted score", () => {
  it("matches a hand-calculated example", () => {
    // 7×.25 + 9×.15 + 8.5×.15 + 9.5×.10 + 6.5×.20 + 8×.15 = 7.825 → 8.0
    const input: PillarScoresInput = {
      gameplay: { score: 7 },
      story: { score: 9 },
      visuals: { score: 8.5 },
      audio: { score: 9.5 },
      content: { score: 6.5 },
      technical: { score: 8 },
    };
    const result = evaluateScores(input);
    expect(result.status === "complete" && result.exact).toBeCloseTo(7.825, 10);
    expect(calculateFinalScore(input)).toBe(8);
  });

  it("returns the bounds for uniform scores", () => {
    expect(calculateFinalScore(all(10))).toBe(10);
    expect(calculateFinalScore(all(0))).toBe(0);
    expect(calculateFinalScore(all(7.5))).toBe(7.5);
  });

  it("always lands on a 0.5 step", () => {
    for (const a of SCORE_OPTIONS) {
      for (const b of [0, 3.5, 6, 9.5]) {
        const final = calculateFinalScore({ ...all(a), content: { score: b }, technical: { score: 10 - b } });
        expect(Number.isInteger(final! * 2), `${a}/${b} → ${final}`).toBe(true);
      }
    }
  });

  it("rounds to the nearest 0.5, half up, exactly", () => {
    // Σ score×weight = 725 → 7.25 (exactly between 7.0 and 7.5) → 7.5
    const input: PillarScoresInput = {
      gameplay: { score: 7 },
      story: { score: 7 },
      visuals: { score: 7 },
      audio: { score: 7 },
      content: { score: 7.5 },
      technical: { score: 8 },
    };
    expect(calculateFinalScore(input)).toBe(7.5);
    // Σ = 7×85 + 8.5×15 = 722.5 → 7.225 → 7.0
    expect(calculateFinalScore({ ...all(7), technical: { score: 8.5 } })).toBe(7);
    // Σ = 715 → 7.15 → 7.0
    expect(
      calculateFinalScore({ gameplay: { score: 6.5 }, story: { score: 7.5 }, visuals: { score: 7 }, audio: { score: 6.5 }, content: { score: 7.5 }, technical: { score: 8 } }),
    ).toBe(7);
  });

  it("is not affected by floating-point error", () => {
    // Σ = 8.5×25 + 7.5×75 = 775 → 7.75 → 8.0; summing decimal weights in floating point can land just below .75
    expect(calculateFinalScore({ ...all(7.5), gameplay: { score: 8.5 } })).toBe(8);
  });

  it("displays final scores with exactly one decimal and a Greek comma", () => {
    expect(formatFinalScore(8)).toBe("8,0");
    expect(formatFinalScore(7.5)).toBe("7,5");
    expect(formatCategoryScore(8)).toBe("8");
    expect(formatCategoryScore(7.5)).toBe("7,5");
  });
});

describe("score classification", () => {
  it("follows the official bands at every boundary", () => {
    const cases: [number, string][] = [
      [0, "Poor"],
      [4.5, "Poor"],
      [5, "Mediocre"],
      [5.5, "Mediocre"],
      [6, "Decent"],
      [6.5, "Decent"],
      [7, "Good"],
      [7.5, "Good"],
      [8, "Excellent"],
      [8.5, "Excellent"],
      [9, "Outstanding"],
      [9.5, "Masterpiece"],
      [10, "Masterpiece"],
    ];
    for (const [score, english] of cases) expect(scoreClass(score).english, String(score)).toBe(english);
  });
});

describe("N/A handling", () => {
  it("excludes N/A categories and normalises the remaining weight", () => {
    // Story N/A: (6×25 + 8×15 + 8×10 + 8×20 + 8×15) / 85 = 630 / 85 = 7.41… → 7.5
    // (counting N/A as 0 would give 6.3 → 6.5)
    const input: PillarScoresInput = { ...all(8), gameplay: { score: 6 }, story: { notApplicable: true } };
    const result = evaluateScores(input);
    expect(result.status).toBe("complete");
    if (result.status !== "complete") return;
    expect(result.exact).toBeCloseTo(630 / 85, 10);
    expect(result.final).toBe(7.5);
    expect(result.applicableWeight).toBe(85);
    const story = result.breakdown.find((r) => r.key === "story")!;
    expect(story).toMatchObject({ notApplicable: true, score: null, effectiveWeight: 0 });
    const total = result.breakdown.reduce((sum, r) => sum + r.effectiveWeight, 0);
    expect(total).toBeCloseTo(100, 0);
  });

  it("ignores the score of a category marked N/A", () => {
    expect(calculateFinalScore({ ...all(8), audio: { score: 0, notApplicable: true } })).toBe(8);
  });

  it("does not penalise a game for several genuinely inapplicable categories", () => {
    expect(calculateFinalScore({ ...all(9), story: { notApplicable: true }, audio: { notApplicable: true }, visuals: { notApplicable: true } })).toBe(9);
  });

  it("rejects N/A for Gameplay and Technical Performance", () => {
    for (const key of ["gameplay", "technical"] as const) {
      const result = evaluateScores({ ...all(8), [key]: { notApplicable: true } });
      expect(result.status).toBe("incomplete");
      if (result.status === "incomplete") expect(result.invalid).toContain(key);
    }
  });
});

describe("incomplete and invalid input", () => {
  it("has no final score until every category is scored or N/A", () => {
    const result = evaluateScores({ gameplay: { score: 8 }, technical: { score: 7 } });
    expect(result.status).toBe("incomplete");
    if (result.status === "incomplete") expect(result.missing).toEqual(["story", "visuals", "audio", "content"]);
    expect(calculateFinalScore(undefined)).toBeNull();
    expect(calculateFinalScore({})).toBeNull();
  });

  it("rejects scores outside 0–10 or not in steps of 0.5", () => {
    for (const bad of [7.3, 10.5, -0.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(isValidCategoryScore(bad)).toBe(false);
      expect(calculateFinalScore({ ...all(8), content: { score: bad } })).toBeNull();
    }
    expect(isValidCategoryScore("8")).toBe(false);
    expect(isValidCategoryScore(0)).toBe(true);
  });
});

describe("Studio validation", () => {
  it("requires a score, or N/A where N/A is allowed", () => {
    expect(validatePillar("story", { score: 7.5 })).toBe(true);
    expect(validatePillar("story", undefined)).toMatch(/Βαθμολόγησε/);
    expect(validatePillar("story", { notApplicable: true })).toBe(true);
    expect(validatePillar("gameplay", { notApplicable: true })).toMatch(/δεν μπορεί να είναι N\/A/);
    expect(validatePillar("technical", { score: 7.25 })).toMatch(/βήματα του 0,5/);
  });

  it("builds a 'needs scoring' query covering every pillar", () => {
    for (const key of PILLAR_KEYS) expect(NEEDS_SCORING_FILTER).toContain(`pillars.${key}.score`);
    expect(NEEDS_SCORING_FILTER).not.toContain("pillars.gameplay.notApplicable");
    expect(NEEDS_SCORING_FILTER).toContain("pillars.story.notApplicable");
  });
});

describe("scoring state of a review", () => {
  it("uses the calculated score when the framework is complete, even if a legacy score exists", () => {
    expect(resolveScoring(all(8), 6)).toMatchObject({ kind: "framework", final: 8 });
  });

  it("keeps the legacy score only while no category has been scored, never inventing category scores", () => {
    expect(resolveScoring(undefined, 8.5)).toEqual({ kind: "legacy", final: 8.5 });
    expect(resolveScoring({}, 9)).toEqual({ kind: "legacy", final: 9 });
  });

  it("is pending when partly scored or never scored", () => {
    expect(resolveScoring({ gameplay: { score: 8 } }, 8.5)).toEqual({ kind: "pending" });
    expect(resolveScoring(undefined, undefined)).toEqual({ kind: "pending" });
  });

  it("sorts pending reviews last in both directions", () => {
    const items = [{ kind: "pending" as const }, { kind: "legacy" as const, final: 6 }, resolveScoring(all(9))];
    expect([...items].sort(compareByScore("desc")).map((s) => s.kind)).toEqual(["framework", "legacy", "pending"]);
    expect([...items].sort(compareByScore("asc")).map((s) => s.kind)).toEqual(["legacy", "framework", "pending"]);
  });
});
