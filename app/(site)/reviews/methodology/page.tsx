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
  PILLARS,
  SCORE_CLASSES,
  VALUE_FOR_MONEY_LABELS,
  evaluateScores,
  formatFinalScore,
} from "@/lib/reviews/framework";
import { buildMetadata } from "@/lib/seo/metadata";
import { webPageJsonLd } from "@/lib/seo/jsonld";

const PATH = "/reviews/methodology";
const TITLE = "Πώς βαθμολογούμε";
const DESCRIPTION =
  "Το CouchGamers Review Framework: έξι κατηγορίες με σταθερά βάρη, βαθμολογίες 0–10 σε βήματα του 0,5 και αυτόματη τελική βαθμολογία, ίδια σε γραπτά και video reviews.";

const PRINCIPLES = [
  { title: "Τίμια κριτική", text: "Λέμε τι πιστεύουμε, με παραδείγματα από το παιχνίδι. Καμία βαθμολογία δεν «διορθώνεται» για να βγει πιο ψηλά ή πιο χαμηλά." },
  { title: "Αυτό που παίξαμε", text: "Γράφουμε πάντα σε ποια πλατφόρμα και σε ποιο build παίξαμε, και αν ο κωδικός ήταν από τον publisher." },
  { title: "Σταθερά κριτήρια", text: "Οι κατηγορίες και τα βάρη είναι ίδια σε κάθε review. Το είδος αλλάζει την έμφαση μέσα σε κάθε κατηγορία, όχι τον τύπο." },
  { title: "Χωρίς spoilers", text: "Τα spoilers κρύβονται πίσω από σαφή προειδοποίηση. Το review διαβάζεται ολόκληρο χωρίς να χαλάσει το παιχνίδι." },
  { title: "Ένα review, δύο μορφές", text: "Το γραπτό και το video review έχουν τις ίδιες βαθμολογίες και την ίδια ετυμηγορία." },
  { title: "Ενημερώσεις", text: "Αν ένα patch αλλάξει ουσιαστικά την εμπειρία, ενημερώνουμε το review και σημειώνουμε την ημερομηνία." },
];

/** Worked example with Story marked N/A, shown to explain normalisation. */
const EXAMPLE = evaluateScores({
  gameplay: { score: 8.5 },
  story: { notApplicable: true },
  visuals: { score: 8 },
  audio: { score: 7.5 },
  content: { score: 7 },
  technical: { score: 9 },
});

export const metadata: Metadata = buildMetadata({ title: TITLE, description: DESCRIPTION, path: PATH });

export default function MethodologyPage() {
  return (
    <>
      <PageHeader
        title={TITLE}
        kicker="CouchGamers Review Framework"
        description={DESCRIPTION}
        breadcrumbs={[
          { name: "Reviews", href: "/reviews" },
          { name: TITLE, href: PATH },
        ]}
      />

      <div className="container-site space-y-20 py-14 sm:py-20">
        <section aria-labelledby="pillars-heading">
          <SectionHeading
            id="pillars-heading"
            title="Οι έξι κατηγορίες"
            kicker="Βάρη"
            description="Κάθε κατηγορία παίρνει βαθμό από 0 έως 10, σε βήματα του 0,5. Τα βάρη είναι σταθερά και δεν αλλάζουν ανά review."
          />
          <ol className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {PILLARS.map((p, i) => (
              <li key={p.key} className="flex flex-col rounded-md border border-line bg-surface-1 p-5">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-display text-sm font-extrabold tabular-nums text-fg-subtle">{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-display text-2xl font-black tabular-nums text-brand-text">{p.weight}%</span>
                </div>
                <h3 className="mt-2 text-lg font-extrabold">{p.title}</h3>
                <p className="text-xs uppercase tracking-wide text-fg-subtle">{p.englishTitle}</p>
                <p className="mt-3 text-sm leading-relaxed text-fg-muted">{p.criteria.join(" · ")}</p>
                <p className="mt-auto pt-4 text-xs font-semibold text-fg-subtle">{p.allowNotApplicable ? "Μπορεί να είναι N/A" : "Βαθμολογείται πάντα"}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="formula-heading" className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:gap-16">
          <div>
            <SectionHeading id="formula-heading" title="Η τελική βαθμολογία" kicker="Τύπος" />
            <div className="mt-6 space-y-4 text-pretty leading-relaxed text-fg-muted">
              <p>Η τελική βαθμολογία υπολογίζεται αυτόματα. Κανείς δεν τη γράφει ή τη διορθώνει με το χέρι.</p>
              <p className="rounded-md border border-line bg-surface-1 p-4 font-display font-bold text-fg">
                Τελική = Σ (βαθμός × βάρος) ÷ Σ (βάρη των κατηγοριών που εφαρμόζονται)
              </p>
              <p>Η τελική βαθμολογία στρογγυλοποιείται στο πλησιέστερο 0,5, όπως και οι κατηγορίες (7,25 → 7,5 · 7,7 → 7,5 · 7,8 → 8,0).</p>
              <h3 className="pt-4 text-lg font-extrabold text-fg">N/A</h3>
              <p>{NOT_APPLICABLE_NOTE}</p>
              <p>
                Μια κατηγορία N/A δεν μετράει ως 0: βγαίνει από τον υπολογισμό και τα βάρη των υπόλοιπων κανονικοποιούνται. Gameplay και Τεχνική Απόδοση
                υπάρχουν σε κάθε παιχνίδι, γι’ αυτό βαθμολογούνται πάντα.
              </p>
            </div>
          </div>
          {EXAMPLE.status === "complete" ? (
            <figure className="self-start rounded-lg border border-line bg-surface-1 p-5 sm:p-6">
              <figcaption className="kicker mb-4">Παράδειγμα · ιστορία N/A</figcaption>
              <div className="mb-5 flex items-center gap-4">
                <ScoreBadge score={EXAMPLE.final} size="md" />
                <p className="text-sm text-fg-muted">
                  {EXAMPLE.applicableWeight}% εφαρμόσιμο βάρος. Ακριβής μέσος όρος {EXAMPLE.exact.toFixed(2).replace(".", ",")}, τελική {formatFinalScore(EXAMPLE.final)}.
                </p>
              </div>
              <ScoreBreakdown breakdown={EXAMPLE.breakdown} showMethodologyLink={false} />
              <p className="mt-4 text-xs text-fg-subtle">Ενδεικτικοί αριθμοί για την εξήγηση του τύπου. Δεν αφορούν κάποιο παιχνίδι.</p>
            </figure>
          ) : null}
        </section>

        <section aria-labelledby="classes-heading">
          <SectionHeading id="classes-heading" title="Τι σημαίνει κάθε βαθμολογία" kicker="Κλίμακα" />
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {SCORE_CLASSES.map((c, i) => {
              const upper = i === 0 ? 10 : SCORE_CLASSES[i - 1]!.min - 0.5;
              return (
                <li key={c.label} className="rounded-md border border-line bg-surface-1 p-4">
                  <p className="font-display text-sm font-bold tabular-nums text-fg-subtle">
                    {upper === c.min ? formatFinalScore(c.min) : `${formatFinalScore(c.min)}–${formatFinalScore(upper)}`}
                  </p>
                  <p className="mt-1 font-extrabold">{c.label}</p>
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="genre-heading">
          <SectionHeading
            id="genre-heading"
            title="Ίδιο framework σε κάθε είδος"
            kicker="Είδη"
            description="Το είδος αλλάζει τι κοιτάμε πιο προσεκτικά μέσα σε κάθε κατηγορία. Οι κατηγορίες και τα βάρη μένουν ίδια."
          />
          <dl className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {GENRE_GUIDANCE.map((g) => (
              <div key={g.genre} className="rounded-md border border-line bg-surface-1 p-5">
                <dt className="font-extrabold">{g.genre}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-fg-muted">{g.emphasis}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="value-heading" className="grid gap-8 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 id="value-heading" className="text-3xl font-black tracking-tight">
              Αξία για τα χρήματα
            </h2>
            <p className="mt-4 leading-relaxed text-fg-muted">
              Η τιμή αλλάζει με τις εκπτώσεις και διαφέρει ανά χώρα, οπότε δεν μπαίνει στη βαθμολογία. Τη σχολιάζουμε χωριστά στην ετυμηγορία, με μία από
              τις ενδείξεις: {Object.values(VALUE_FOR_MONEY_LABELS).join(", ")}. Το ίδιο ισχύει για τα υπέρ, τα κατά και την ετυμηγορία: εξηγούν τη
              βαθμολογία, δεν την αλλάζουν.
            </p>
          </div>
          <div>
            <h2 className="text-3xl font-black tracking-tight">Οι αρχές μας</h2>
            <ul className="mt-4 space-y-3">
              {PRINCIPLES.map((p) => (
                <li key={p.title}>
                  <span className="font-extrabold">{p.title}.</span> <span className="text-fg-muted">{p.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <p className="text-fg-muted">
          Reviews πριν από το framework κρατούν την αρχική τους βαθμολογία, με σαφή σήμανση, μέχρι να βαθμολογηθούν ξανά.{" "}
          <Link href="/reviews" className="font-semibold text-brand-text underline-offset-2 hover:underline">
            Όλα τα reviews
          </Link>
        </p>
      </div>

      <JsonLd data={webPageJsonLd({ path: PATH, name: TITLE, description: DESCRIPTION })} />
    </>
  );
}
