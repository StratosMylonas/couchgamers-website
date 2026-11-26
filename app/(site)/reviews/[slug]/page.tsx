import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CmsImage } from "@/components/ui/CmsImage";
import { ScoreBadge } from "@/components/ui/ScoreBadge";
import { SampleBadge } from "@/components/ui/Badges";
import { Byline } from "@/components/content/Byline";
import { RichText } from "@/components/content/RichText";
import { ShareButtons } from "@/components/content/ShareButtons";
import { AuthorBox } from "@/components/content/AuthorBox";
import { ReviewCard } from "@/components/cards/ReviewCard";
import { CheckIcon, MinusIcon } from "@/components/icons";
import { JsonLd } from "@/components/seo/JsonLd";
import { getReview, getReviewSlugs } from "@/lib/content";
import { PLATFORM_LABELS, formatDate, formatScore, scoreLabel } from "@/lib/format";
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
    // Sample reviews carry a placeholder score, so they are kept out of search results.
    noIndex: review.seo.noIndex || review.isSample,
  });
}

function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 border-b border-line py-3 last:border-0">
      <dt className="text-fg-subtle">{label}</dt>
      <dd className="text-right font-semibold text-fg">{children}</dd>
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
              {review.cover ? (
                <CmsImage image={review.cover} sizes="240px" priority />
              ) : hero ? (
                <CmsImage image={hero} sizes="240px" priority />
              ) : null}
            </div>
            <div>
              <div className="mb-4 flex items-center gap-2">
                <span className="kicker">Review · {review.gameTitle}</span>
                {review.isSample ? <SampleBadge /> : null}
              </div>
              <h1 className="text-balance text-3xl font-black leading-[1.1] tracking-tight sm:text-5xl">{review.headline}</h1>
              <p className="mt-4 max-w-3xl text-pretty text-lg leading-relaxed text-fg-muted">{review.summary}</p>
              <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-5">
                <ScoreBadge score={review.score} size="lg" showLabel label={review.isSample ? "Ενδεικτική" : undefined} />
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
              <p className="font-bold text-warning">Δείγμα review — όχι πραγματική κριτική</p>
              <p className="mt-1">
                Τα στοιχεία του παιχνιδιού είναι πραγματικά, όμως η βαθμολογία, τα υπέρ/κατά και η ετυμηγορία είναι
                ενδεικτικά placeholders για την παρουσίαση του layout. Αντικατέστησέ τα με την πραγματική κριτική των
                CouchGamers από το Sanity Studio.
              </p>
            </aside>
          ) : null}

          <RichText value={review.body} />

          {review.gallery.length ? (
            <section aria-labelledby="gallery-heading" className="mt-12">
              <h2 id="gallery-heading" className="mb-5 text-2xl font-extrabold">
                Gallery
              </h2>
              <ul className="grid grid-cols-2 gap-3">
                {review.gallery.map((image, i) => (
                  <li key={image.src + i}>
                    <figure>
                      <div className="relative aspect-video overflow-hidden rounded-md bg-surface-2">
                        <CmsImage image={image} sizes="(min-width: 1024px) 352px, 50vw" />
                      </div>
                      {image.caption ? <figcaption className="mt-2 text-xs text-fg-subtle">{image.caption}</figcaption> : null}
                    </figure>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {review.pros.length || review.cons.length ? (
            <section aria-label="Υπέρ και κατά" className="mt-12 grid gap-4 sm:grid-cols-2">
              <div className="rounded-md border border-success/30 bg-success/5 p-5">
                <h2 className="mb-3 text-lg font-extrabold text-success">Υπέρ</h2>
                <ul className="space-y-2.5">
                  {review.pros.map((p) => (
                    <li key={p} className="flex gap-2.5 text-[0.9375rem] leading-snug text-fg-muted">
                      <CheckIcon className="mt-0.5 size-4 shrink-0 text-success" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-md border border-brand/30 bg-brand/5 p-5">
                <h2 className="mb-3 text-lg font-extrabold text-brand-text">Κατά</h2>
                <ul className="space-y-2.5">
                  {review.cons.map((c) => (
                    <li key={c} className="flex gap-2.5 text-[0.9375rem] leading-snug text-fg-muted">
                      <MinusIcon className="mt-0.5 size-4 shrink-0 text-brand-text" />
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          ) : null}

          {review.verdict ? (
            <section aria-labelledby="verdict-heading" className="mt-12 rounded-lg border border-line-strong bg-surface-1 p-6 sm:p-8">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                <ScoreBadge score={review.score} size="lg" />
                <div>
                  <h2 id="verdict-heading" className="kicker">
                    Ετυμηγορία · {formatScore(review.score)}/10 · {review.isSample ? "ενδεικτική βαθμολογία" : scoreLabel(review.score)}
                  </h2>
                  <p className="mt-2 font-serif text-lg leading-relaxed text-fg">{review.verdict}</p>
                </div>
              </div>
            </section>
          ) : null}

          <div className="mt-10 border-t border-line pt-8">
            <ShareButtons url={url} title={review.headline} />
          </div>
          <div className="mt-10">
            <AuthorBox authors={review.authors} />
          </div>
        </div>

        <aside aria-label="Στοιχεία παιχνιδιού" className="lg:pt-1">
          <div className="sticky top-24 rounded-md border border-line bg-surface-1 p-5">
            <h2 className="mb-2 text-lg font-extrabold">{review.gameTitle}</h2>
            <dl className="text-sm">
              {review.developer ? <InfoRow label="Developer">{review.developer}</InfoRow> : null}
              {review.publisher ? <InfoRow label="Publisher">{review.publisher}</InfoRow> : null}
              {review.releaseDate ? (
                <InfoRow label="Κυκλοφορία">
                  <time dateTime={review.releaseDate}>{formatDate(review.releaseDate)}</time>
                </InfoRow>
              ) : null}
              {review.platforms.length ? <InfoRow label="Πλατφόρμες">{review.platforms.map((p) => PLATFORM_LABELS[p]).join(", ")}</InfoRow> : null}
              {review.reviewedOn ? <InfoRow label="Δοκιμάστηκε σε">{PLATFORM_LABELS[review.reviewedOn]}</InfoRow> : null}
              {review.genres.length ? <InfoRow label="Είδος">{review.genres.join(", ")}</InfoRow> : null}
              <InfoRow label="Βαθμολογία">
                {formatScore(review.score)}/10{review.isSample ? " (ενδεικτική)" : ""}
              </InfoRow>
            </dl>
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
