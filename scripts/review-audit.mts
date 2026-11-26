/**
 * Lists reviews that still need scoring under the CouchGamers Review Framework.
 * Read-only: it never changes a document.
 *
 *   npm run reviews:audit
 *
 * Reads NEXT_PUBLIC_SANITY_PROJECT_ID / NEXT_PUBLIC_SANITY_DATASET and, for private
 * datasets or drafts, SANITY_API_READ_TOKEN from .env.local.
 */
import { existsSync } from "node:fs";
import { createClient } from "@sanity/client";
import { NEEDS_SCORING_FILTER, PILLARS, evaluateScores, formatFinalScore, type PillarScoresInput } from "../lib/reviews/framework";
import { resolveScoring } from "../lib/reviews/scoring";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
const token = process.env.SANITY_API_READ_TOKEN;

if (!projectId) {
  console.error("Missing NEXT_PUBLIC_SANITY_PROJECT_ID (see .env.example). Without Sanity the site uses only the bundled sample review.");
  process.exit(1);
}

const client = createClient({ projectId, dataset, token, apiVersion: "2025-10-01", useCdn: false, perspective: token ? "raw" : "published" });

interface Row {
  _id: string;
  gameTitle?: string;
  slug?: string;
  isSample?: boolean;
  legacyScore?: number;
  pillars?: PillarScoresInput;
}

const rows = await client.fetch<Row[]>(
  `*[${NEEDS_SCORING_FILTER}] | order(publishedAt desc) { _id, gameTitle, "slug": slug.current, isSample, "legacyScore": score, pillars }`,
);

if (!rows.length) {
  console.log(`✓ Every review in ${projectId}/${dataset} is fully scored.`);
  process.exit(0);
}

console.log(`${rows.length} review(s) in ${projectId}/${dataset} need scoring:\n`);
for (const r of rows) {
  const scoring = resolveScoring(r.pillars, r.legacyScore);
  const evaluation = evaluateScores(r.pillars);
  const missing = evaluation.status === "incomplete" ? [...evaluation.missing, ...evaluation.invalid] : [];
  const state =
    scoring.kind === "legacy"
      ? `legacy ${formatFinalScore(scoring.final)} (shown as pre-framework score)`
      : missing.length === PILLARS.length
        ? "no score (shown as «Σε αξιολόγηση»)"
        : "partly scored (shown as «Σε αξιολόγηση»)";
  const draft = r._id.startsWith("drafts.") ? " [draft]" : "";
  console.log(`• ${r.gameTitle ?? r._id}${r.isSample ? " [sample]" : ""}${draft}  /reviews/${r.slug ?? "?"}`);
  console.log(`    ${state}`);
  if (missing.length && missing.length < PILLARS.length) console.log(`    missing or invalid: ${missing.join(", ")}`);
}
