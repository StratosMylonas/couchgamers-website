import Link from "next/link";
import type { ArticleSummary } from "@/types/content";
import { CmsImage } from "@/components/ui/CmsImage";
import { SampleBadge } from "@/components/ui/Badges";
import { formatShortDate, readingTimeLabel } from "@/lib/format";
import { cn } from "@/lib/cn";
import { localePath, type Locale } from "@/lib/i18n/config";

type Variant = "lead" | "standard" | "compact" | "row";

interface Props {
  article: ArticleSummary;
  variant?: Variant;
  priority?: boolean;
  headingLevel?: "h2" | "h3";
  className?: string;
  locale?: Locale;
}

function Meta({ article, className, locale }: { article: ArticleSummary; className?: string; locale: Locale }) {
  const authors = article.authors.map((a) => a.name).join(" & ");
  return (
    <p className={cn("flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-fg-subtle", className)}>
      {authors ? <span className="font-semibold text-fg-muted">{authors}</span> : null}
      {authors ? <span aria-hidden>·</span> : null}
      <time dateTime={article.publishedAt}>{formatShortDate(article.publishedAt, locale)}</time>
      <span aria-hidden>·</span>
      <span>{readingTimeLabel(article.readingTime, locale)}</span>
    </p>
  );
}

export function ArticleCard({ article, variant = "standard", priority, headingLevel: H = "h3", className, locale = "el" }: Props) {
  const href = localePath(article.language, `/articles/${article.slug}`);

  if (variant === "lead") {
    return (
      <article className={cn("group relative isolate overflow-hidden rounded-md bg-surface-1", className)}>
        <div className="relative aspect-[4/3] sm:aspect-[16/9]">
          {article.image ? (
            <CmsImage
              image={article.image}
              sizes="(min-width: 1280px) 820px, (min-width: 1024px) 66vw, 100vw"
              priority={priority}
              className="transition-transform duration-700 ease-out group-hover:scale-[1.02]"
            />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/60 to-transparent" aria-hidden />
        </div>
        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8">
          <div className="mb-3 flex items-center gap-2">
            {article.category ? <span className="kicker">{article.category.title}</span> : null}
            {article.isSample ? <SampleBadge locale={locale} /> : null}
          </div>
          <H className="max-w-3xl text-2xl font-black leading-[1.12] tracking-tight text-fg sm:text-4xl">
            <Link href={href} className="after:absolute after:inset-0 after:content-['']">
              <span className="link-underline">{article.title}</span>
            </Link>
          </H>
          <p className="mt-3 hidden max-w-2xl text-fg-muted sm:line-clamp-2">{article.excerpt}</p>
          <Meta article={article} locale={locale} className="mt-4" />
        </div>
      </article>
    );
  }

  if (variant === "row") {
    return (
      <article className={cn("group relative grid grid-cols-[7rem_1fr] gap-4 sm:grid-cols-[12rem_1fr] sm:gap-6", className)}>
        <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-surface-2">
          {article.image ? <CmsImage image={article.image} sizes="(min-width: 640px) 192px, 112px" className="transition-transform duration-500 group-hover:scale-[1.03]" /> : null}
        </div>
        <div className="min-w-0">
          <div className="mb-1.5 flex items-center gap-2">
            {article.category ? <span className="kicker">{article.category.title}</span> : null}
            {article.isSample ? <SampleBadge locale={locale} /> : null}
          </div>
          <H className="text-base font-extrabold leading-snug text-fg sm:text-xl">
            <Link href={href} className="after:absolute after:inset-0 after:content-['']">
              <span className="link-underline">{article.title}</span>
            </Link>
          </H>
          <p className="mt-2 hidden text-sm text-fg-muted sm:line-clamp-2">{article.excerpt}</p>
          <Meta article={article} locale={locale} className="mt-2" />
        </div>
      </article>
    );
  }

  if (variant === "compact") {
    return (
      <article className={cn("group relative flex gap-4", className)}>
        <div className="min-w-0 flex-1">
          {article.category ? <span className="kicker text-[0.6875rem]">{article.category.title}</span> : null}
          <H className="mt-1 text-[0.9375rem] font-bold leading-snug text-fg">
            <Link href={href} className="after:absolute after:inset-0 after:content-['']">
              <span className="link-underline">{article.title}</span>
            </Link>
          </H>
          <time dateTime={article.publishedAt} className="mt-1.5 block text-xs text-fg-subtle">
            {formatShortDate(article.publishedAt, locale)}
          </time>
        </div>
        <div className="relative aspect-square w-20 shrink-0 overflow-hidden rounded-sm bg-surface-2">
          {article.image ? <CmsImage image={article.image} sizes="80px" /> : null}
        </div>
      </article>
    );
  }

  return (
    <article className={cn("group relative flex flex-col", className)}>
      <div className="relative aspect-[16/10] overflow-hidden rounded-md bg-surface-2">
        {article.image ? (
          <CmsImage
            image={article.image}
            sizes="(min-width: 1280px) 400px, (min-width: 768px) 45vw, 100vw"
            priority={priority}
            className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : null}
        {article.isSample ? <SampleBadge locale={locale} className="absolute left-3 top-3 bg-bg/80" /> : null}
      </div>
      <div className="mt-4 flex flex-1 flex-col">
        {article.category ? <span className="kicker">{article.category.title}</span> : null}
        <H className="mt-2 text-xl font-extrabold leading-snug text-fg">
          <Link href={href} className="after:absolute after:inset-0 after:content-['']">
            <span className="link-underline">{article.title}</span>
          </Link>
        </H>
        <p className="mt-2 line-clamp-3 text-[0.9375rem] leading-relaxed text-fg-muted">{article.excerpt}</p>
        <Meta article={article} locale={locale} className="mt-auto pt-4" />
      </div>
    </article>
  );
}
