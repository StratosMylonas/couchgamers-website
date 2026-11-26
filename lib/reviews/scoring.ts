import type { ReviewScoring } from "@/types/content";
import { evaluateScores, type PillarScoresInput } from "./framework";

/**
 * Framework scores win. A review with no pillar scores at all but a legacy score keeps
 * that score (pre-framework reviews are never given invented category scores).
 * Partially scored reviews are "pending" until every pillar is scored or N/A.
 */
export function resolveScoring(pillars: PillarScoresInput | null | undefined, legacyScore?: number | null): ReviewScoring {
  const result = evaluateScores(pillars);
  if (result.status === "complete") return { kind: "framework", final: result.final, breakdown: result.breakdown };
  const untouched = result.breakdown.every((p) => p.score === null && !p.notApplicable);
  if (untouched && typeof legacyScore === "number" && Number.isFinite(legacyScore)) {
    return { kind: "legacy", final: Math.max(0, Math.min(10, Math.round(legacyScore * 10) / 10)) };
  }
  return { kind: "pending" };
}

export function finalScoreOf(scoring: ReviewScoring): number | null {
  return scoring.kind === "pending" ? null : scoring.final;
}

/** Sort comparator: scored reviews by score, pending reviews always last. */
export function compareByScore(direction: "desc" | "asc") {
  return (a: ReviewScoring, b: ReviewScoring): number => {
    const x = finalScoreOf(a);
    const y = finalScoreOf(b);
    if (x === null && y === null) return 0;
    if (x === null) return 1;
    if (y === null) return -1;
    return direction === "desc" ? y - x : x - y;
  };
}
