import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ScoreBreakdown } from "@/components/reviews/ScoreBreakdown";
import { ScoreBadge } from "@/components/ui/ScoreBadge";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  GENRE_GUIDANCE,
  NOT_APPLICABLE_NOTE,
  NOT_APPLICABLE_NOTE_EN,
  PILLARS,
  SCORE_CLASSES,
  VALUE_FOR_MONEY_LABELS,
  VALUE_FOR_MONEY_LABELS_EN,
  evaluateScores,
  formatFinalScore,
} from "@/lib/reviews/framework";
import { decimal } from "@/lib/format";
import { buildMetadata } from "@/lib/seo/metadata";
import { webPageJsonLd } from "@/lib/seo/jsonld";
import { localePath, type Locale } from "@/lib/i18n";

const COPY = {
  el: {
    title: "Πώς βαθμολογούμε",
    description:
      "Το CouchGamers Review Framework: έξι κατηγορίες με σταθερά βάρη, βαθμολογίες 0–10 σε βήματα του 0,5 και αυτόματη τελική βαθμολογία, ίδια σε γραπτά και video reviews.",
    pillars: "Οι έξι κατηγορίες",
    pillarsKicker: "Βάρη",
    pillarsText: "Κάθε κατηγορία παίρνει βαθμό από 0 έως 10, σε βήματα του 0,5. Τα βάρη είναι σταθερά και δεν αλλάζουν ανά review.",
    canBeNa: "Μπορεί να είναι N/A",
    alwaysScored: "Βαθμολογείται πάντα",
    formula: "Η τελική βαθμολογία",
    formulaKicker: "Τύπος",
    formulaIntro: "Η τελική βαθμολογία υπολογίζεται αυτόματα. Κανείς δεν τη γράφει ή τη διορθώνει με το χέρι.",
    formulaText: "Τελική = Σ (βαθμός × βάρος) ÷ Σ (βάρη των κατηγοριών που εφαρμόζονται)",
    rounding: "Η τελική βαθμολογία στρογγυλοποιείται στο πλησιέστερο 0,5, όπως και οι κατηγορίες (7,25 → 7,5 · 7,7 → 7,5 · 7,8 → 8,0).",
    naNote: NOT_APPLICABLE_NOTE,
    naText:
      "Μια κατηγορία N/A δεν μετράει ως 0: βγαίνει από τον υπολογισμό και τα βάρη των υπόλοιπων κανονικοποιούνται. Gameplay και Τεχνική Απόδοση υπάρχουν σε κάθε παιχνίδι, γι’ αυτό βαθμολογούνται πάντα.",
    example: "Παράδειγμα · ιστορία N/A",
    exampleText: (weight: number, exact: string, final: string) => `${weight}% εφαρμόσιμο βάρος. Ακριβής μέσος όρος ${exact}, τελική ${final}.`,
    exampleNote: "Ενδεικτικοί αριθμοί για την εξήγηση του τύπου. Δεν αφορούν κάποιο παιχνίδι.",
    classes: "Τι σημαίνει κάθε βαθμολογία",
    classesKicker: "Κλίμακα",
    genres: "Ίδιο framework σε κάθε είδος",
    genresKicker: "Είδη",
    genresText: "Το είδος αλλάζει τι κοιτάμε πιο προσεκτικά μέσα σε κάθε κατηγορία. Οι κατηγορίες και τα βάρη μένουν ίδια.",
    value: "Αξία για τα χρήματα",
    valueText: (labels: string) =>
      `Η τιμή αλλάζει με τις εκπτώσεις και διαφέρει ανά χώρα, οπότε δεν μπαίνει στη βαθμολογία. Τη σχολιάζουμε χωριστά στην ετυμηγορία, με μία από τις ενδείξεις: ${labels}. Το ίδιο ισχύει για τα υπέρ, τα κατά και την ετυμηγορία: εξηγούν τη βαθμολογία, δεν την αλλάζουν.`,
    principlesTitle: "Οι αρχές μας",
    principles: [
      { title: "Τίμια κριτική", text: "Λέμε τι πιστεύουμε, με παραδείγματα από το παιχνίδι. Καμία βαθμολογία δεν «διορθώνεται» για να βγει πιο ψηλά ή πιο χαμηλά." },
      { title: "Αυτό που παίξαμε", text: "Γράφουμε πάντα σε ποια πλατφόρμα και σε ποιο build παίξαμε, και αν ο κωδικός ήταν από τον publisher." },
      { title: "Σταθερά κριτήρια", text: "Οι κατηγορίες και τα βάρη είναι ίδια σε κάθε review. Το είδος αλλάζει την έμφαση μέσα σε κάθε κατηγορία, όχι τον τύπο." },
      { title: "Χωρίς spoilers", text: "Τα spoilers κρύβονται πίσω από σαφή προειδοποίηση. Το review διαβάζεται ολόκληρο χωρίς να χαλάσει το παιχνίδι." },
      { title: "Ένα review, δύο μορφές", text: "Το γραπτό και το video review έχουν τις ίδιες βαθμολογίες και την ίδια ετυμηγορία." },
      { title: "Ενημερώσεις", text: "Αν ένα patch αλλάξει ουσιαστικά την εμπειρία, ενημερώνουμε το review και σημειώνουμε την ημερομηνία." },
    ],
    legacy: "Reviews πριν από το framework κρατούν την αρχική τους βαθμολογία, με σαφή σήμανση, μέχρι να βαθμολογηθούν ξανά.",
    allReviews: "Όλα τα reviews",
  },
  en: {
    title: "How we score",
    description:
      "The CouchGamers Review Framework: six categories with fixed weights, 0–10 scores in steps of 0.5 and an automatically calculated final score — the same for written and video reviews.",
    pillars: "The six categories",
    pillarsKicker: "Weights",
    pillarsText: "Each category is scored from 0 to 10 in steps of 0.5. The weights are fixed and never change from review to review.",
    canBeNa: "Can be N/A",
    alwaysScored: "Always scored",
    formula: "The final score",
    formulaKicker: "Formula",
    formulaIntro: "The final score is calculated automatically. Nobody types it in or adjusts it by hand.",
    formulaText: "Final = Σ (score × weight) ÷ Σ (weights of the categories that apply)",
    rounding: "The final score is rounded to the nearest 0.5, just like the categories (7.25 → 7.5 · 7.7 → 7.5 · 7.8 → 8.0).",
    naNote: NOT_APPLICABLE_NOTE_EN,
    naText:
      "An N/A category doesn’t count as 0: it’s left out of the calculation and the remaining weights are normalised. Every game has gameplay and technical performance, so those two are always scored.",
    example: "Example · story N/A",
    exampleText: (weight: number, exact: string, final: string) => `${weight}% applicable weight. Exact average ${exact}, final ${final}.`,
    exampleNote: "Illustrative numbers to explain the formula. They don’t belong to any game.",
    classes: "What each score means",
    classesKicker: "Scale",
    genres: "One framework for every genre",
    genresKicker: "Genres",
    genresText: "The genre changes what we look at most closely within each category. The categories and weights stay the same.",
    value: "Value for money",
    valueText: (labels: string) =>
      `Prices change with sales and differ between countries, so price isn’t part of the score. We comment on it separately in the verdict, using one of these labels: ${labels}. The same goes for the pros, the cons and the verdict: they explain the score, they don’t change it.`,
    principlesTitle: "Our principles",
    principles: [
      { title: "Honest criticism", text: "We say what we think, with examples from the game. No score is ever “adjusted” up or down." },
      { title: "What we played", text: "We always state the platform and build we played, and whether the code came from the publisher." },
      { title: "Consistent criteria", text: "The categories and weights are the same in every review. The genre changes the emphasis within each category, not the formula." },
      { title: "No spoilers", text: "Spoilers sit behind a clear warning. You can read the whole review without the game being spoiled." },
      { title: "One review, two formats", text: "The written and video reviews share the same scores and the same verdict." },
      { title: "Updates", text: "If a patch meaningfully changes the experience, we update the review and note the date." },
    ],
    legacy: "Reviews published before the framework keep their original score, clearly labelled, until they’re re-scored.",
    allReviews: "All reviews",
  },
};

/** Worked example with Story marked N/A, shown to explain normalisation. */
const EXAMPLE = evaluateScores({
  gameplay: { score: 8.5 },
  story: { notApplicable: true },
  visuals: { score: 8 },
  audio: { score: 7.5 },
  content: { score: 7 },
  technical: { score: 9 },
});

export function methodologyMetadata(locale: Locale): Metadata {
  const t = COPY[locale];
  return buildMetadata({ title: t.title, description: t.description, path: localePath(locale, "/reviews/methodology") });
}

export function MethodologyView({ locale }: { locale: Locale }) {
  const t = COPY[locale];
  const greek = locale === "el";
  const path = localePath(locale, "/reviews/methodology");
  const valueLabels = Object.values(greek ? VALUE_FOR_MONEY_LABELS : VALUE_FOR_MONEY_LABELS_EN).join(", ");

  return (
    <>
      <PageHeader
        title={t.title}
        kicker="CouchGamers Review Framework"
        description={t.description}
        breadcrumbs={[{ name: "Reviews", href: "/reviews" }, { name: t.title, href: path }]}
        locale={locale}
      />

      <div className="container-site space-y-20 py-14 sm:py-20">
        <section aria-labelledby="pillars-heading">
          <SectionHeading id="pillars-heading" title={t.pillars} kicker={t.pillarsKicker} description={t.pillarsText} />
          <ol className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {PILLARS.map((p, i) => (
              <li key={p.key} className="flex flex-col rounded-md border border-line bg-surface-1 p-5">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-display text-sm font-extrabold tabular-nums text-fg-subtle">{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-display text-2xl font-black tabular-nums text-brand-text">{p.weight}%</span>
                </div>
                <h3 className="mt-2 text-lg font-extrabold">{greek ? p.title : p.englishTitle}</h3>
                {greek ? <p className="text-xs uppercase tracking-wide text-fg-subtle">{p.englishTitle}</p> : null}
                <p className="mt-3 text-sm leading-relaxed text-fg-muted">{(greek ? p.criteria : p.englishCriteria).join(" · ")}</p>
                <p className="mt-auto pt-4 text-xs font-semibold text-fg-subtle">{p.allowNotApplicable ? t.canBeNa : t.alwaysScored}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="formula-heading" className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:gap-16">
          <div>
            <SectionHeading id="formula-heading" title={t.formula} kicker={t.formulaKicker} />
            <div className="mt-6 space-y-4 text-pretty leading-relaxed text-fg-muted">
              <p>{t.formulaIntro}</p>
              <p className="rounded-md border border-line bg-surface-1 p-4 font-display font-bold text-fg">{t.formulaText}</p>
              <p>{t.rounding}</p>
              <h3 className="pt-4 text-lg font-extrabold text-fg">N/A</h3>
              <p>{t.naNote}</p>
              <p>{t.naText}</p>
            </div>
          </div>
          {EXAMPLE.status === "complete" ? (
            <figure className="self-start rounded-lg border border-line bg-surface-1 p-5 sm:p-6">
              <figcaption className="kicker mb-4">{t.example}</figcaption>
              <div className="mb-5 flex items-center gap-4">
                <ScoreBadge score={EXAMPLE.final} size="md" locale={locale} />
                <p className="text-sm text-fg-muted">
                  {t.exampleText(EXAMPLE.applicableWeight, decimal(EXAMPLE.exact.toFixed(2), locale), formatFinalScore(EXAMPLE.final, locale))}
                </p>
              </div>
              <ScoreBreakdown breakdown={EXAMPLE.breakdown} showMethodologyLink={false} locale={locale} />
              <p className="mt-4 text-xs text-fg-subtle">{t.exampleNote}</p>
            </figure>
          ) : null}
        </section>

        <section aria-labelledby="classes-heading">
          <SectionHeading id="classes-heading" title={t.classes} kicker={t.classesKicker} />
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {SCORE_CLASSES.map((c, i) => {
              const upper = i === 0 ? 10 : SCORE_CLASSES[i - 1]!.min - 0.5;
              return (
                <li key={c.label} className="rounded-md border border-line bg-surface-1 p-4">
                  <p className="font-display text-sm font-bold tabular-nums text-fg-subtle">
                    {upper === c.min ? formatFinalScore(c.min, locale) : `${formatFinalScore(c.min, locale)}–${formatFinalScore(upper, locale)}`}
                  </p>
                  <p className="mt-1 font-extrabold">{greek ? c.label : c.english}</p>
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="genre-heading">
          <SectionHeading id="genre-heading" title={t.genres} kicker={t.genresKicker} description={t.genresText} />
          <dl className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {GENRE_GUIDANCE.map((g) => (
              <div key={g.genre} className="rounded-md border border-line bg-surface-1 p-5">
                <dt className="font-extrabold">{g.genre}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-fg-muted">{greek ? g.emphasis : g.englishEmphasis}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="value-heading" className="grid gap-8 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 id="value-heading" className="text-3xl font-black tracking-tight">
              {t.value}
            </h2>
            <p className="mt-4 leading-relaxed text-fg-muted">{t.valueText(valueLabels)}</p>
          </div>
          <div>
            <h2 className="text-3xl font-black tracking-tight">{t.principlesTitle}</h2>
            <ul className="mt-4 space-y-3">
              {t.principles.map((p) => (
                <li key={p.title}>
                  <span className="font-extrabold">{p.title}.</span> <span className="text-fg-muted">{p.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <p className="text-fg-muted">
          {t.legacy}{" "}
          <Link href="/reviews" className="font-semibold text-brand-text underline-offset-2 hover:underline">
            {t.allReviews}
          </Link>
        </p>
      </div>

      <JsonLd data={webPageJsonLd({ path, name: t.title, description: t.description, locale })} />
    </>
  );
}
