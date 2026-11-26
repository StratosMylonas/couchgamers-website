import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Review } from "@/types/content";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CmsImage } from "@/components/ui/CmsImage";
import { SampleBadge } from "@/components/ui/Badges";
import { Byline } from "@/components/content/Byline";
import { RichText } from "@/components/content/RichText";
import { ShareButtons } from "@/components/content/ShareButtons";
import { AuthorBox } from "@/components/content/AuthorBox";
import { ReviewCard } from "@/components/cards/ReviewCard";
import { CouchGamersScore } from "@/components/reviews/CouchGamersScore";
import { ReviewScoreBadge } from "@/components/reviews/ReviewScoreBadge";
import { ScoreBreakdown } from "@/components/reviews/ScoreBreakdown";
import { ClickToLoadEmbed } from "@/components/video/ClickToLoadEmbed";
import { CheckIcon, MinusIcon } from "@/components/icons";
import { JsonLd } from "@/components/seo/JsonLd";
import { getReview, getReviewSlugs } from "@/lib/content";
import { getEmbed } from "@/lib/embeds";
import { PLATFORM_LABELS, formatDate } from "@/lib/format";
import { COPY_SOURCE_LABELS, VALUE_FOR_MONEY_LABELS } from "@/lib/reviews/framework";
import { buildMetadata } from "@/lib/seo/metadata";
import { reviewJsonLd } from "@/lib/seo/jsonld";
import { absoluteUrl } from "@/lib/site";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return (await getReviewSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await getReview(slug);
  if (!data) return {};
  const { review } = data;
  return buildMetadata({
    title: review.seo.title ?? `${review.gameTitle} review`,
    description: review.seo.description ?? review.summary,
    path: `/reviews/${review.slug}`,
    image: review.seo.socialImage ?? review.image ?? review.cover,
    type: "article",
    publishedTime: review.publishedAt,
    modifiedTime: review.updatedAt,
    authors: review.authors.map((a) => absoluteUrl(`/authors/${a.slug}`)),
    section: "Reviews",
    tags: [review.gameTitle, ...review.genres],
    keywords: [review.seo.focusKeyword, ...(review.seo.secondaryKeywords ?? [])].filter((k): k is string => Boolean(k)),
    // Sample reviews carry illustrative scores, so they are kept out of search results.
    noIndex: review.seo.noIndex || review.isSample,
  });
}

function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 border-b border-line py-2.5 last:border-0">
      <dt className="text-fg-subtle">{label}</dt>
      <dd className="text-right font-semibold text-fg">{children}</dd>
    </div>
  );
}

function GameInfo({ review }: { review: Review }) {
  return (
    <dl className="text-sm">
      {review.developer ? <InfoRow label="Developer">{review.developer}</InfoRow> : null}
      {review.publisher ? <InfoRow label="Publisher">{review.publisher}</InfoRow> : null}
      {review.releaseDate ? (
        <InfoRow label="Κυκλοφορία">
          <time dateTime={review.releaseDate}>{formatDate(review.releaseDate)}</time>
        </InfoRow>
      ) : null}
      {review.genres.length ? <InfoRow label="Είδος">{review.genres.join(", ")}</InfoRow> : null}
      {review.platforms.length ? <InfoRow label="Διαθέσιμο σε">{review.platforms.map((p) => PLATFORM_LABELS[p]).join(", ")}</InfoRow> : null}
      {review.reviewedPlatforms.length ? <InfoRow label="Δοκιμάστηκε σε">{review.reviewedPlatforms.map((p) => PLATFORM_LABELS[p]).join(", ")}</InfoRow> : null}
      {review.buildVersion ? <InfoRow label="Έκδοση">{review.buildVersion}</InfoRow> : null}
      {review.reviewDate ? (
        <InfoRow label="Ημ. δοκιμής">
          <time dateTime={review.reviewDate}>{formatDate(review.reviewDate)}</time>
        </InfoRow>
      ) : null}
      {review.copySource ? (
        <InfoRow label="Αντίτυπο">
          {COPY_SOURCE_LABELS[review.copySource]}
          {review.copySourceNote ? <span className="block text-xs font-normal text-fg-subtle">{review.copySourceNote}</span> : null}
        </InfoRow>
      ) : null}
    </dl>
  );
}

function ProsCons({ pros, cons }: { pros: string[]; cons: string[] }) {
  if (!pros.length && !cons.length) return null;
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="rounded-md border border-success/30 bg-success/5 p-5">
        <h3 className="mb-3 text-lg font-extrabold text-success">Υπέρ</h3>
        <ul className="space-y-2.5">
          {pros.map((p) => (
            <li key={p} className="flex gap-2.5 text-[0.9375rem] leading-snug text-fg-muted">
              <CheckIcon className="mt-0.5 size-4 shrink-0 text-success" />
              {p}
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-md border border-brand/30 bg-brand/5 p-5">
        <h3 className="mb-3 text-lg font-extrabold text-brand-text">Κατά</h3>
        <ul className="space-y-2.5">
          {cons.map((c) => (
            <li key={c} className="flex gap-2.5 text-[0.9375rem] leading-snug text-fg-muted">
              <MinusIcon className="mt-0.5 size-4 shrink-0 text-brand-text" />
              {c}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default async function ReviewPage({ params }: Props) {
  const { slug } = await params;
  const data = await getReview(slug);
  if (!data) notFound();
  const { review, related } = data;
  const url = absoluteUrl(`/reviews/${review.slug}`);
  const hero = review.image ?? review.cover;
  const { scoring } = review;
  const video = review.videoUrl ? getEmbed(review.videoUrl) : null;

  return (
    <article>
      <header className="relative isolate overflow-hidden border-b border-line">
        {hero ? (
          <div className="absolute inset-0 -z-10 opacity-30" aria-hidden>
            <CmsImage image={hero} sizes="100vw" alt="" className="blur-sm" />
            <div className="absolute inset-0 bg-gradient-to-b from-bg/40 via-bg/80 to-bg" />
          </div>
        ) : null}
        <div className="container-site py-8 sm:py-12">
          <Breadcrumbs
            items={[
              { name: "Reviews", href: "/reviews" },
              { name: review.gameTitle, href: `/reviews/${review.slug}` },
            ]}
            className="mb-8"
          />
          <div className="grid items-end gap-8 md:grid-cols-[minmax(0,15rem)_1fr] lg:gap-12">
            <div className="relative mx-auto aspect-[3/4] w-48 overflow-hidden rounded-md bg-surface-2 shadow-lg md:mx-0 md:w-full">
              {review.cover ? <CmsImage image={review.cover} sizes="240px" priority /> : hero ? <CmsImage image={hero} sizes="240px" priority /> : null}
            </div>
            <div>
              <div className="mb-4 flex flex-wrap items-center gap-2">
                <span className="kicker">Review · {review.gameTitle}</span>
                {review.isSample ? <SampleBadge /> : null}
              </div>
              <h1 className="text-balance text-3xl font-black leading-[1.1] tracking-tight sm:text-5xl">{review.headline}</h1>
              <p className="mt-4 max-w-3xl text-pretty text-lg leading-relaxed text-fg-muted">{review.summary}</p>
              <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-5">
                <a href="#verdict" className="rounded-full" aria-label="Μετάβαση στην ετυμηγορία">
                  <ReviewScoreBadge scoring={scoring} size="md" showLabel label={review.isSample ? "Ενδεικτική" : undefined} />
                </a>
                <Byline authors={review.authors} publishedAt={review.publishedAt} updatedAt={review.updatedAt} />
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container-site grid gap-12 py-12 lg:grid-cols-[minmax(0,44rem)_minmax(0,20rem)] lg:justify-between">
        <div className="min-w-0">
          {review.isSample ? (
            <aside role="note" className="mb-8 rounded-md border border-warning/40 bg-warning/10 px-5 py-4 text-sm leading-relaxed text-fg-muted">
              <p className="font-bold text-warning">Δείγμα review: όχι πραγματική κριτική</p>
              <p className="mt-1">
                Τα στοιχεία του παιχνιδιού είναι πραγματικά, όμως οι βαθμολογίες των κατηγοριών, τα υπέρ/κατά και η ετυμηγορία είναι ενδεικτικά
                placeholders για την παρουσίαση του CouchGamers Review Framework. Αντικατέστησέ τα με την πραγματική κριτική από το Sanity Studio.
              </p>
            </aside>
          ) : null}

          {review.body.length ? <RichText value={review.body} /> : null}

          {video ? (
            <section aria-labelledby="video-review-title" className="mt-12">
              <h2 id="video-review-title" className="mb-4 text-lg font-extrabold">
                Το video review
              </h2>
              <ClickToLoadEmbed embed={video} title={`${review.gameTitle}: video review των CouchGamers`} url={review.videoUrl!} />
            </section>
          ) : null}

          <section id="verdict" aria-labelledby="verdict-heading" className="mt-14 scroll-mt-24 rounded-lg border border-line-strong bg-surface-1 p-6 sm:p-8">
            <p className="font-display text-xs font-bold uppercase tracking-[0.16em] text-fg-subtle">The CouchGamers Verdict</p>
            <h2 id="verdict-heading" className="mt-2 text-2xl font-extrabold sm:text-[1.75rem]">
              Η ετυμηγορία των CouchGamers
            </h2>

            <div className="mt-6 grid gap-8 md:grid-cols-[16rem_minmax(0,1fr)] md:items-start">
              {scoring.kind === "pending" ? (
                <div className="rounded-lg border border-line-strong bg-surface-2 px-6 py-8 text-center">
                  <p className="font-display text-lg font-black uppercase text-fg">Σε αξιολόγηση</p>
                  <p className="mt-1 text-xs text-fg-subtle">Η τελική βαθμολογία εμφανίζεται όταν βαθμολογηθούν και οι 6 κατηγορίες.</p>
                </div>
              ) : (
                <CouchGamersScore scoring={scoring} isSample={review.isSample} className="mx-auto md:mx-0" />
              )}
              <div className="min-w-0">
                {review.verdict ? <p className="font-serif text-lg leading-relaxed text-fg">{review.verdict}</p> : null}
                {review.whoShouldPlay ? (
                  <p className="mt-5 text-[0.9375rem] leading-relaxed text-fg-muted">
                    <span className="font-display font-bold text-fg">Για ποιον είναι: </span>
                    {review.whoShouldPlay}
                  </p>
                ) : null}
                {scoring.kind === "framework" ? (
                  <ScoreBreakdown breakdown={scoring.breakdown} className="mt-7 border-t border-line pt-6" />
                ) : null}
              </div>
            </div>

            <div className="mt-8">
              <ProsCons pros={review.pros} cons={review.cons} />
            </div>

            {review.valueForMoney ? (
              <div className="mt-6 rounded-md border border-line bg-surface-2 px-5 py-4 text-sm leading-relaxed text-fg-muted">
                <p className="font-display font-bold text-fg">
                  Αξία για τα χρήματα{review.valueForMoney.rating ? `: ${VALUE_FOR_MONEY_LABELS[review.valueForMoney.rating]}` : ""}
                </p>
                {review.valueForMoney.note ? <p className="mt-1">{review.valueForMoney.note}</p> : null}
                <p className="mt-1 text-xs text-fg-subtle">Δεν επηρεάζει την τελική βαθμολογία.</p>
              </div>
            ) : null}
          </section>

          <div className="mt-10 border-t border-line pt-8">
            <ShareButtons url={url} title={review.headline} />
          </div>
          <div className="mt-10">
            <AuthorBox authors={review.authors} />
          </div>
        </div>

        <aside aria-label="Στοιχεία παιχνιδιού και βαθμολογία" className="lg:pt-1">
          <div className="sticky top-24 space-y-5">
            <div className="rounded-md border border-line bg-surface-1 p-5">
              <h2 className="mb-2 text-lg font-extrabold">{review.gameTitle}</h2>
              <GameInfo review={review} />
              {review.testSetup ? <p className="mt-3 border-t border-line pt-3 text-xs leading-relaxed text-fg-subtle">{review.testSetup}</p> : null}
            </div>
          </div>
        </aside>
      </div>

      {related.length ? (
        <section aria-labelledby="related-reviews" className="border-t border-line bg-surface-1/40">
          <div className="container-site py-14">
            <h2 id="related-reviews" className="mb-8 text-2xl font-extrabold">
              Περισσότερα reviews
            </h2>
            <ul className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
              {related.map((r) => (
                <li key={r.id}>
                  <ReviewCard review={r} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <JsonLd data={reviewJsonLd(review)} />
    </article>
  );
}
