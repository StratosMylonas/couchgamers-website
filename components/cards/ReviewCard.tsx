import Link from "next/link";
import type { ReviewSummary } from "@/types/content";
import { CmsImage } from "@/components/ui/CmsImage";
import { ReviewScoreBadge } from "@/components/reviews/ReviewScoreBadge";
import { SampleBadge } from "@/components/ui/Badges";
import { PLATFORM_SHORT, formatShortDate } from "@/lib/format";
import { cn } from "@/lib/cn";
import { getDictionary, localePath, type Locale } from "@/lib/i18n";

interface Props {
  review: ReviewSummary;
  variant?: "standard" | "feature" | "lead";
  priority?: boolean;
  headingLevel?: "h2" | "h3";
  className?: string;
  locale?: Locale;
}

function Cover({ review, sizes }: { review: ReviewSummary; sizes: string }) {
  if (review.cover) return <CmsImage image={review.cover} sizes={sizes} />;
  if (review.image) return <CmsImage image={review.image} sizes={sizes} />;
  return (
    <div className="flex h-full items-end bg-gradient-to-br from-surface-3 to-brand-deep p-4">
      <span className="font-display text-lg font-black leading-tight text-fg">{review.gameTitle}</span>
    </div>
  );
}

export function ReviewCard({ review, variant = "standard", priority, headingLevel: H = "h3", className, locale = "el" }: Props) {
  const href = localePath(review.language, `/reviews/${review.slug}`);
  const t = getDictionary(locale);

  if (variant === "lead") {
    return (
      <article className={cn("group relative isolate overflow-hidden rounded-md bg-surface-1", className)}>
        <div className="relative aspect-[4/3] sm:aspect-[16/9]">
          {review.image ? <CmsImage image={review.image} sizes="(min-width: 1024px) 66vw, 100vw" priority={priority} className="transition-transform duration-700 group-hover:scale-[1.02]" /> : null}
          <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/60 to-transparent" aria-hidden />
        </div>
        <div className="absolute inset-x-0 bottom-0 flex items-end gap-5 p-5 sm:p-8">
          <div className="min-w-0 flex-1">
            <div className="mb-3 flex items-center gap-2">
              <span className="kicker">{t.common.review}</span>
              {review.isSample ? <SampleBadge locale={locale} /> : null}
            </div>
            <H className="text-2xl font-black leading-[1.12] tracking-tight text-fg sm:text-4xl">
              <Link href={href} className="after:absolute after:inset-0 after:content-['']">
                <span className="link-underline">{review.headline}</span>
              </Link>
            </H>
            <p className="mt-3 hidden max-w-2xl text-fg-muted sm:line-clamp-2">{review.summary}</p>
          </div>
          <ReviewScoreBadge scoring={review.scoring} size="md" className="shrink-0" locale={locale} />
        </div>
      </article>
    );
  }

  if (variant === "feature") {
    return (
      <article className={cn("group relative grid overflow-hidden rounded-md border border-line bg-surface-1 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]", className)}>
        <div className="relative aspect-[16/10] md:aspect-auto md:min-h-[22rem]">
          {review.image ? <CmsImage image={review.image} sizes="(min-width: 768px) 55vw, 100vw" priority={priority} className="transition-transform duration-700 group-hover:scale-[1.02]" /> : null}
        </div>
        <div className="flex flex-col p-6 sm:p-8">
          <div className="flex items-center gap-2">
            <span className="kicker">{t.common.featuredReview}</span>
            {review.isSample ? <SampleBadge locale={locale} /> : null}
          </div>
          <H className="mt-3 text-2xl font-black leading-tight text-fg sm:text-3xl">
            <Link href={href} className="after:absolute after:inset-0 after:content-['']">
              <span className="link-underline">{review.headline}</span>
            </Link>
          </H>
          <p className="mt-3 line-clamp-4 text-fg-muted">{review.summary}</p>
          <div className="mt-auto flex items-center justify-between gap-4 pt-6">
            <ReviewScoreBadge scoring={review.scoring} size="md" showLabel label={review.isSample ? t.score.illustrative : undefined} locale={locale} />
            <ul className="flex flex-wrap justify-end gap-1.5">
              {review.platforms.slice(0, 4).map((p) => (
                <li key={p} className="tag">
                  {PLATFORM_SHORT[p]}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className={cn("group relative flex flex-col", className)}>
      <div className="relative aspect-[3/4] overflow-hidden rounded-md bg-surface-2">
        <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-[1.03]">
          <Cover review={review} sizes="(min-width: 1024px) 280px, (min-width: 640px) 33vw, 50vw" />
        </div>
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-bg/90 to-transparent" aria-hidden />
        <ReviewScoreBadge scoring={review.scoring} size="sm" className="absolute bottom-3 right-3" locale={locale} />
        {review.isSample ? <SampleBadge locale={locale} className="absolute left-3 top-3 bg-bg/80" /> : null}
      </div>
      <div className="mt-3">
        <p className="text-xs font-semibold text-fg-subtle">
          {review.platforms.slice(0, 3).map((p) => PLATFORM_SHORT[p]).join(" · ")}
        </p>
        <H className="mt-1 text-base font-extrabold leading-snug text-fg sm:text-lg">
          <Link href={href} className="after:absolute after:inset-0 after:content-['']">
            <span className="link-underline">{review.gameTitle}</span>
          </Link>
        </H>
        <p className="mt-1 text-xs text-fg-subtle">
          {review.genres[0] ? `${review.genres[0]} · ` : ""}
          <time dateTime={review.publishedAt}>{formatShortDate(review.publishedAt, locale)}</time>
        </p>
      </div>
    </article>
  );
}
