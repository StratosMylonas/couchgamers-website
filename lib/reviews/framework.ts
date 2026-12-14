/**
 * CouchGamers Review Framework — the single source of truth for the six review
 * pillars, their weights, the written/video structure and the scoring formula.
 * Used by the website, the Sanity Studio (validation, live score) and the tests.
 * Pure TypeScript: no React, no server-only imports.
 */

import type { Locale } from "@/lib/i18n/config";

export const PILLAR_KEYS = ["gameplay", "story", "visuals", "audio", "content", "technical"] as const;
export type PillarKey = (typeof PILLAR_KEYS)[number];

export interface PillarDefinition {
  key: PillarKey;
  /** Greek title used on the site and in the Studio. */
  title: string;
  /** Official bilingual name of the pillar. */
  englishTitle: string;
  /** Short label for compact breakdowns. */
  shortTitle: string;
  /** Weight in percent. All weights add up to 100. */
  weight: number;
  /** What the pillar evaluates, regardless of genre. */
  criteria: string[];
  englishCriteria: string[];
  /** Gameplay and Technical Performance apply to every game and can never be N/A. */
  allowNotApplicable: boolean;
}

export const PILLARS: readonly PillarDefinition[] = [
  {
    key: "gameplay",
    title: "Gameplay & Μηχανισμοί",
    englishTitle: "Gameplay & Mechanics",
    shortTitle: "Gameplay",
    weight: 25,
    criteria: ["Χειρισμός και απόκριση", "Μηχανισμοί και gameplay loop", "Μάχη και κίνηση", "Level design", "Δυσκολία", "Πόσο διασκεδαστικό είναι"],
    englishCriteria: ["Controls and responsiveness", "Mechanics and gameplay loop", "Combat and movement", "Level design", "Difficulty", "Fun factor"],
    allowNotApplicable: false,
  },
  {
    key: "story",
    title: "Ιστορία & Κόσμος",
    englishTitle: "Story & World",
    shortTitle: "Ιστορία",
    weight: 15,
    criteria: ["Αφήγηση", "Χαρακτήρες και διάλογοι", "World-building", "Ατμόσφαιρα", "Ρυθμός", "Συναισθηματικός αντίκτυπος"],
    englishCriteria: ["Narrative", "Characters and dialogue", "World-building", "Atmosphere", "Pacing", "Emotional impact"],
    allowNotApplicable: true,
  },
  {
    key: "visuals",
    title: "Γραφικά & Art Direction",
    englishTitle: "Visuals & Art Direction",
    shortTitle: "Γραφικά",
    weight: 15,
    criteria: ["Γραφικά", "Καλλιτεχνικό ύφος", "Animations", "Περιβάλλοντα", "Εφέ", "Παρουσίαση"],
    englishCriteria: ["Graphics", "Art style", "Animations", "Environments", "Effects", "Presentation"],
    allowNotApplicable: true,
  },
  {
    key: "audio",
    title: "Ήχος & Μουσική",
    englishTitle: "Audio & Music",
    shortTitle: "Ήχος",
    weight: 10,
    criteria: ["Soundtrack", "Sound design", "Voice acting", "Ποιότητα ήχου", "Ατμόσφαιρα"],
    englishCriteria: ["Soundtrack", "Sound design", "Voice acting", "Audio quality", "Atmosphere"],
    allowNotApplicable: true,
  },
  {
    key: "content",
    title: "Περιεχόμενο & Replayability",
    englishTitle: "Content & Replayability",
    shortTitle: "Περιεχόμενο",
    weight: 20,
    criteria: ["Ποικιλία περιεχομένου", "Πρόοδος", "Εξερεύνηση", "Ουσιαστικές δραστηριότητες", "Διάρκεια σε σχέση με τον σχεδιασμό", "Replayability"],
    englishCriteria: ["Content variety", "Progression", "Exploration", "Meaningful activities", "Length relative to design", "Replayability"],
    allowNotApplicable: true,
  },
  {
    key: "technical",
    title: "Τεχνική Απόδοση & Φινίρισμα",
    englishTitle: "Technical Performance & Polish",
    shortTitle: "Τεχνικά",
    weight: 15,
    criteria: ["Βελτιστοποίηση", "Σταθερότητα FPS", "Bugs και glitches", "Χρόνοι φόρτωσης", "Συνολικό φινίρισμα"],
    englishCriteria: ["Optimisation", "Frame-rate stability", "Bugs and glitches", "Loading times", "Overall polish"],
    allowNotApplicable: false,
  },
];

export const PILLAR_BY_KEY: Record<PillarKey, PillarDefinition> = Object.fromEntries(PILLARS.map((p) => [p.key, p])) as Record<PillarKey, PillarDefinition>;

/** Genre adapts *what* is emphasised inside each pillar, never the pillars or weights. */
export const GENRE_GUIDANCE: readonly { genre: string; emphasis: string; englishEmphasis: string }[] = [
  {
    genre: "Horror",
    emphasis: "Ένταση, μηχανισμοί επιβίωσης, ατμόσφαιρα και ήχος που χτίζει τον φόβο.",
    englishEmphasis: "Tension, survival mechanics, atmosphere and sound that builds dread.",
  },
  {
    genre: "Racing",
    emphasis: "Handling, φυσική, πίστες, ποικιλία οχημάτων και αίσθηση ταχύτητας.",
    englishEmphasis: "Handling, physics, tracks, vehicle variety and sense of speed.",
  },
  { genre: "RPG", emphasis: "Μάχη, πρόοδος του χαρακτήρα, αφήγηση και world-building.", englishEmphasis: "Combat, character progression, narrative and world-building." },
  { genre: "Platformer", emphasis: "Κίνηση, level design, ακρίβεια χειρισμού.", englishEmphasis: "Movement, level design and precise controls." },
  {
    genre: "Multiplayer",
    emphasis: "Ισορροπία, matchmaking, game modes και σταθερότητα servers.",
    englishEmphasis: "Balance, matchmaking, game modes and server stability.",
  },
];

export const NOT_APPLICABLE_NOTE =
  "N/A μόνο όταν η κατηγορία πραγματικά δεν υπάρχει στο παιχνίδι (π.χ. ιστορία σε ένα καθαρό puzzle ή racing game χωρίς αφήγηση). Ποτέ για να ανεβάσει ή να ρίξει τη βαθμολογία.";

export const NOT_APPLICABLE_NOTE_EN =
  "N/A only when the category genuinely doesn’t exist in the game (e.g. story in a pure puzzle game or a racing game with no narrative). Never to push the score up or down.";

export type ReviewSectionKey = "hook" | "game" | PillarKey | "verdict";

export interface ReviewSectionDefinition {
  key: ReviewSectionKey;
  /** Section title in a written review. */
  written: string;
  /** Section title in a video review. */
  video: string;
  pillar: PillarKey | null;
  /** What the section must achieve (shared by written and video). */
  guide: string;
  /** Extra direction for the video version. */
  videoGuide: string;
}

/** The nine sections shared by written and video reviews, in order. */
export const REVIEW_SECTIONS: readonly ReviewSectionDefinition[] = [
  {
    key: "hook",
    written: "The Hook",
    video: "The Hook",
    pillar: null,
    guide: "Η κεντρική εντύπωση του παιχνιδιού, ειπωμένη έτσι που να θες να συνεχίσεις. Όχι περίληψη, όχι βαθμολογία.",
    videoGuide: "Το πιο δυνατό πλάνο ή στιγμή και μία φράση που λέει τι νιώσαμε. Πρώτα δευτερόλεπτα, χωρίς εισαγωγές.",
  },
  {
    key: "game",
    written: "Το παιχνίδι",
    video: "Τι παίζουμε;",
    pillar: null,
    guide: "Είδος, developer, premise, πλατφόρμες και σε τι παίξαμε. Σύντομα: όσο χρειάζεται για να καταλάβει ο αναγνώστης τι είναι.",
    videoGuide: "Γρήγορο πλαίσιο με gameplay από πίσω. Πλατφόρμα δοκιμής και build στην οθόνη.",
  },
  ...PILLARS.map((p) => ({
    key: p.key,
    written: p.title,
    video: p.title,
    pillar: p.key,
    guide: `${p.criteria.join(", ")}. Εξήγησε γιατί πήρε αυτή τη βαθμολογία, με συγκεκριμένα παραδείγματα από το παιχνίδι.`,
    videoGuide:
      p.key === "technical"
        ? "Δείξε, μην πεις: FPS, bugs, loading στην πλατφόρμα που δοκιμάσαμε. Ανέφερε το build."
        : "Δείξε τα παραδείγματα σε footage. Μίλα φυσικά, σαν να το λες σε φίλο στον καναπέ.",
  })),
  {
    key: "verdict",
    written: "Η ετυμηγορία των CouchGamers",
    video: "Ετυμηγορία & τελική βαθμολογία",
    pillar: null,
    guide: "Σύνοψη της εμπειρίας, για ποιον είναι, τα βασικά υπέρ και κατά. Η αξία για τα χρήματα συζητιέται εδώ, εκτός βαθμολογίας.",
    videoGuide: "Σύνοψη, ποιος πρέπει να το παίξει, κύρια υπέρ/κατά και αποκάλυψη της τελικής βαθμολογίας με το breakdown στην οθόνη.",
  },
];

// ---------------------------------------------------------------------------
// Scoring
// ---------------------------------------------------------------------------

export const SCORE_MIN = 0;
export const SCORE_MAX = 10;
export const SCORE_STEP = 0.5;

/** 0, 0.5, 1 … 10 — the only values a category score may take. */
export const SCORE_OPTIONS: readonly number[] = Array.from({ length: SCORE_MAX / SCORE_STEP + 1 }, (_, i) => i * SCORE_STEP);

export interface PillarScoreInput {
  score?: number | null;
  notApplicable?: boolean | null;
}

export type PillarScoresInput = Partial<Record<PillarKey, PillarScoreInput | null | undefined>>;

export interface PillarScore {
  key: PillarKey;
  title: string;
  shortTitle: string;
  /** Nominal weight in percent. */
  weight: number;
  score: number | null;
  notApplicable: boolean;
  /** Share of the final score after N/A normalisation, in percent (0 when N/A or unscored). */
  effectiveWeight: number;
}

export type ScoreEvaluation =
  | { status: "complete"; final: number; exact: number; breakdown: PillarScore[]; applicableWeight: number }
  | { status: "incomplete"; breakdown: PillarScore[]; missing: PillarKey[]; invalid: PillarKey[] };

export function isValidCategoryScore(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= SCORE_MIN && value <= SCORE_MAX && Number.isInteger(value * 2);
}

/**
 * Weighted final score with N/A normalisation:
 *   final = Σ(score × weight) / Σ(weight of applicable pillars), rounded half-up to the nearest 0.5.
 * Computed in integers (half points × percent) so the result is exact.
 */
export function evaluateScores(input: PillarScoresInput | null | undefined): ScoreEvaluation {
  const missing: PillarKey[] = [];
  const invalid: PillarKey[] = [];
  let numerator = 0; // Σ (score × 2) × weight
  let applicableWeight = 0;

  const rows = PILLARS.map((p) => {
    const entry = input?.[p.key];
    const notApplicable = Boolean(entry?.notApplicable);
    const score = entry?.score ?? null;
    if (notApplicable) {
      if (!p.allowNotApplicable) invalid.push(p.key);
      return { p, score: null, notApplicable: p.allowNotApplicable };
    }
    if (score === null) missing.push(p.key);
    else if (!isValidCategoryScore(score)) invalid.push(p.key);
    else {
      numerator += score * 2 * p.weight;
      applicableWeight += p.weight;
    }
    return { p, score: isValidCategoryScore(score) ? score : null, notApplicable: false };
  });

  const breakdown: PillarScore[] = rows.map(({ p, score, notApplicable }) => ({
    key: p.key,
    title: p.title,
    shortTitle: p.shortTitle,
    weight: p.weight,
    score,
    notApplicable,
    effectiveWeight: score !== null && applicableWeight ? Math.round((p.weight / applicableWeight) * 1000) / 10 : 0,
  }));

  if (missing.length || invalid.length || applicableWeight === 0) {
    return { status: "incomplete", breakdown, missing, invalid };
  }
  // Exact score = numerator / (2 × applicableWeight); in half points that is numerator / applicableWeight,
  // rounded half-up in integer arithmetic.
  const halves = Math.floor((2 * numerator + applicableWeight) / (2 * applicableWeight));
  return { status: "complete", final: halves / 2, exact: numerator / (2 * applicableWeight), breakdown, applicableWeight };
}

export function calculateFinalScore(input: PillarScoresInput | null | undefined): number | null {
  const result = evaluateScores(input);
  return result.status === "complete" ? result.final : null;
}

const localDecimal = (text: string, locale: Locale) => (locale === "el" ? text.replace(".", ",") : text);

/** Final scores (steps of 0.5) always show one decimal: "8,0" in Greek, "8.0" in English. */
export function formatFinalScore(score: number, locale: Locale = "el"): string {
  return localDecimal(score.toFixed(1), locale);
}

/** Category scores show halves only when needed ("8", "7,5"). */
export function formatCategoryScore(score: number, locale: Locale = "el"): string {
  return Number.isInteger(score) ? String(score) : localDecimal(score.toFixed(1), locale);
}

export function pillarTitle(key: PillarKey, locale: Locale = "el"): string {
  const def = PILLAR_BY_KEY[key];
  return locale === "en" ? def.englishTitle : def.title;
}

/** Verbal classification of a final score, highest band first. `min` is inclusive. */
export const SCORE_CLASSES: readonly { min: number; label: string; english: string }[] = [
  { min: 9.5, label: "Αριστούργημα", english: "Masterpiece" },
  { min: 9, label: "Κορυφαίο", english: "Outstanding" },
  { min: 8, label: "Εξαιρετικό", english: "Excellent" },
  { min: 7, label: "Καλό", english: "Good" },
  { min: 6, label: "Αξιοπρεπές", english: "Decent" },
  { min: 5, label: "Μέτριο", english: "Mediocre" },
  { min: 0, label: "Αδύναμο", english: "Poor" },
];

export function scoreClass(score: number): (typeof SCORE_CLASSES)[number] {
  return SCORE_CLASSES.find((c) => score >= c.min) ?? SCORE_CLASSES[SCORE_CLASSES.length - 1]!;
}

// ---------------------------------------------------------------------------
// Supporting labels (not part of the score)
// ---------------------------------------------------------------------------

export const COPY_SOURCE_LABELS = {
  purchased: "Αγορά από εμάς",
  publisher: "Κωδικός από τον publisher / developer",
  subscription: "Συνδρομητική υπηρεσία",
  other: "Άλλο",
} as const;

/** Value for Money is discussed in the verdict and never affects the final score. */
export const VALUE_FOR_MONEY_LABELS = {
  excellent: "Εξαιρετική",
  good: "Καλή",
  fair: "Μέτρια",
  poor: "Χαμηλή",
  "wait-for-sale": "Περίμενε έκπτωση",
} as const;

export const COPY_SOURCE_LABELS_EN: Record<keyof typeof COPY_SOURCE_LABELS, string> = {
  purchased: "Bought by us",
  publisher: "Code from the publisher / developer",
  subscription: "Subscription service",
  other: "Other",
};

export const VALUE_FOR_MONEY_LABELS_EN: Record<keyof typeof VALUE_FOR_MONEY_LABELS, string> = {
  excellent: "Excellent",
  good: "Good",
  fair: "Fair",
  poor: "Poor",
  "wait-for-sale": "Wait for a sale",
};

/** GROQ filter: reviews where some pillar has neither a score nor a permitted N/A. */
export const NEEDS_SCORING_FILTER = `_type == "review" && (${PILLARS.map((p) =>
  p.allowNotApplicable ? `(!defined(pillars.${p.key}.score) && pillars.${p.key}.notApplicable != true)` : `!defined(pillars.${p.key}.score)`,
).join(" || ")})`;

// ---------------------------------------------------------------------------
// Validation shared by the Studio and the tests
// ---------------------------------------------------------------------------

/** Returns true when valid, otherwise a Greek message for the editor. */
export function validatePillar(key: PillarKey, value: PillarScoreInput | null | undefined): true | string {
  const def = PILLAR_BY_KEY[key];
  if (value?.notApplicable) {
    return def.allowNotApplicable ? true : `Η κατηγορία «${def.title}» δεν μπορεί να είναι N/A.`;
  }
  if (value?.score === null || value?.score === undefined) return `Βαθμολόγησε την κατηγορία «${def.title}» ή σήμανέ τη ως N/A.`;
  if (!isValidCategoryScore(value.score)) return "Η βαθμολογία πρέπει να είναι από 0 έως 10, σε βήματα του 0,5.";
  return true;
}
