import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CmsImage } from "@/components/ui/CmsImage";
import { SampleBadge } from "@/components/ui/Badges";
import { Byline } from "@/components/content/Byline";
import { RichText, tableOfContents } from "@/components/content/RichText";
import { ShareButtons } from "@/components/content/ShareButtons";
import { AuthorBox } from "@/components/content/AuthorBox";
import { SampleNotice } from "@/components/content/SampleNotice";
import { ArticleCard } from "@/components/cards/ArticleCard";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/icons";
import { JsonLd } from "@/components/seo/JsonLd";
import { getArticle } from "@/lib/content";
import { buildMetadata } from "@/lib/seo/metadata";
import { articleJsonLd } from "@/lib/seo/jsonld";
import { absoluteUrl } from "@/lib/site";
import { getDictionary, localePath, type Locale } from "@/lib/i18n";

const COPY = {
  el: {
    articles: "Άρθρα",
    tools: "Εργαλεία άρθρου",
    contents: "Περιεχόμενα",
    share: "Κοινοποίηση",
    prevNext: "Προηγούμενο και επόμενο άρθρο",
    previous: "Προηγούμενο",
    next: "Επόμενο",
    related: "Διάβασε επίσης",
  },
  en: {
    articles: "Articles",
    tools: "Article tools",
    contents: "Contents",
    share: "Share",
    prevNext: "Previous and next article",
    previous: "Previous",
    next: "Next",
    related: "Read next",
  },
} satisfies Record<Locale, Record<string, string>>;

export async function articleMetadata(slug: string): Promise<Metadata> {
  const data = await getArticle(slug);
  if (!data) return {};
  const { article } = data;
  return buildMetadata({
    title: article.seo.title ?? article.title,
    description: article.seo.description ?? article.excerpt,
    path: localePath(article.language, `/articles/${article.slug}`),
    image: article.seo.socialImage ?? article.image,
    type: "article",
    publishedTime: article.publishedAt,
    modifiedTime: article.updatedAt,
    authors: article.authors.map((a) => absoluteUrl(`/authors/${a.slug}`)),
    section: article.category?.title,
    tags: article.tags.map((t) => t.title),
    keywords: [article.seo.focusKeyword, ...(article.seo.secondaryKeywords ?? [])].filter((k): k is string => Boolean(k)),
    noIndex: article.seo.noIndex,
  });
}

/** Article detail. Articles live under the prefix of the language they're written in. */
export async function ArticleView({ slug, locale }: { slug: string; locale: Locale }) {
  const data = await getArticle(slug);
  if (!data) notFound();
  const { article, related, previous, next } = data;
  const path = (s: string) => localePath(locale, `/articles/${s}`);
  if (article.language !== locale) permanentRedirect(localePath(article.language, `/articles/${article.slug}`));

  const t = COPY[locale];
  const dict = getDictionary(locale);
  const url = absoluteUrl(path(article.slug));
  const toc = tableOfContents(article.body);
  const { category, tags } = article;

  const crumbs = [
    { name: t.articles, href: "/articles" },
    ...(category ? [{ name: category.title, href: `/articles/category/${category.slug}` }] : []),
    { name: article.title, href: path(article.slug) },
  ];

  return (
    <article>
      <header className="container-site pt-8 sm:pt-12">
        <Breadcrumbs items={crumbs} className="mb-8" locale={locale} />
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-4 flex items-center justify-center gap-2">
            {category ? (
              <Link href={`/articles/category/${category.slug}`} className="kicker hover:underline">
                {category.title}
              </Link>
            ) : null}
            {article.isSample ? <SampleBadge locale={locale} /> : null}
          </div>
          <h1 className="text-balance text-3xl font-black leading-[1.1] tracking-tight sm:text-5xl">{article.title}</h1>
          {article.subtitle ? <p className="mt-5 text-pretty text-lg leading-relaxed text-fg-muted sm:text-xl">{article.subtitle}</p> : null}
          <div className="mt-7 flex justify-center">
            <Byline
              authors={article.authors}
              publishedAt={article.publishedAt}
              updatedAt={article.updatedAt}
              readingTime={article.readingTime}
              locale={locale}
            />
          </div>
        </div>
        {article.image ? (
          <figure className="mx-auto mt-10 max-w-5xl">
            <div className="relative aspect-[16/9] overflow-hidden rounded-md bg-surface-2">
              <CmsImage image={article.image} sizes="(min-width: 1024px) 1024px, 100vw" priority />
            </div>
            {article.image.caption || article.image.credit ? (
              <figcaption className="mt-3 text-center text-sm text-fg-subtle">
                {article.image.caption}
                {article.image.caption && article.image.credit ? " · " : ""}
                {article.image.credit ? <span className="italic">{article.image.credit}</span> : null}
              </figcaption>
            ) : null}
          </figure>
        ) : null}
      </header>

      <div className="container-site mt-10 grid gap-10 pb-16 lg:grid-cols-[1fr_minmax(0,44rem)_1fr]">
        <aside className="hidden lg:block" aria-label={t.tools}>
          <div className="sticky top-24 ml-auto max-w-56 space-y-8">
            {toc.length >= 3 ? (
              <nav aria-label={t.contents}>
                <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-fg-subtle">{t.contents}</p>
                <ol className="space-y-2 border-l border-line text-sm">
                  {toc.map((h) => (
                    <li key={h.id}>
                      <a href={`#${h.id}`} className="-ml-px block border-l border-transparent pl-3 text-fg-muted hover:border-brand hover:text-fg">
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            ) : null}
            <div>
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-fg-subtle">{t.share}</p>
              <ShareButtons url={url} title={article.title} showLabel={false} t={dict.share} />
            </div>
          </div>
        </aside>

        <div className="min-w-0">
          {article.isSample ? <SampleNotice locale={locale} /> : null}
          <RichText value={article.body} className="mt-8" locale={locale} />

          {tags.length ? (
            <ul className="mt-12 flex flex-wrap gap-2" aria-label="Tags">
              {tags.map((tag) => (
                <li key={tag.slug}>
                  <Link href={`/articles/tag/${tag.slug}`} className="tag">
                    #{tag.title}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}

          <div className="mt-10 border-t border-line pt-8 lg:hidden">
            <ShareButtons url={url} title={article.title} t={dict.share} />
          </div>

          <div className="mt-10">
            <AuthorBox authors={article.authors} locale={locale} />
          </div>

          {previous || next ? (
            <nav aria-label={t.prevNext} className="mt-10 grid gap-4 sm:grid-cols-2">
              {previous ? (
                <Link href={path(previous.slug)} className="group rounded-md border border-line p-5 transition-colors hover:border-line-strong hover:bg-surface-1">
                  <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-fg-subtle">
                    <ArrowLeftIcon className="size-3.5" /> {t.previous}
                  </span>
                  <span className="mt-2 block font-bold leading-snug group-hover:text-brand-text">{previous.title}</span>
                </Link>
              ) : (
                <span className="hidden sm:block" />
              )}
              {next ? (
                <Link href={path(next.slug)} className="group rounded-md border border-line p-5 text-right transition-colors hover:border-line-strong hover:bg-surface-1">
                  <span className="flex items-center justify-end gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-fg-subtle">
                    {t.next} <ArrowRightIcon className="size-3.5" />
                  </span>
                  <span className="mt-2 block font-bold leading-snug group-hover:text-brand-text">{next.title}</span>
                </Link>
              ) : null}
            </nav>
          ) : null}
        </div>
      </div>

      {related.length ? (
        <section aria-labelledby="related-heading" className="border-t border-line bg-surface-1/40">
          <div className="container-site py-14">
            <h2 id="related-heading" className="mb-8 text-2xl font-extrabold">
              {t.related}
            </h2>
            <ul className="grid gap-x-6 gap-y-10 md:grid-cols-3">
              {related.map((a) => (
                <li key={a.id}>
                  <ArticleCard article={a} locale={locale} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <JsonLd data={articleJsonLd(article)} />
    </article>
  );
}
