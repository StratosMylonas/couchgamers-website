import Link from "next/link";
import { SearchIcon } from "@/components/icons";

interface Props {
  categories: { slug: string; title: string; count: number }[];
  tags: { slug: string; title: string; count: number }[];
  activeCategory?: string;
  activeTag?: string;
  query?: string;
}

export function ArticleFilters({ categories, tags, activeCategory, activeTag, query }: Props) {
  const visibleCategories = categories.filter((c) => c.count > 0 || c.slug === activeCategory);
  return (
    <div className="space-y-5">
      <form action="/articles" method="get" role="search" className="relative max-w-xl">
        <label htmlFor="article-search" className="sr-only">
          Αναζήτηση άρθρων
        </label>
        <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-fg-subtle" />
        <input
          id="article-search"
          name="q"
          type="search"
          defaultValue={query}
          placeholder="Αναζήτηση: π.χ. Steam, ιστορία, PlayStation…"
          className="field pl-11 pr-28"
          maxLength={120}
          autoComplete="off"
        />
        <button type="submit" className="btn btn-secondary btn-sm absolute right-1.5 top-1/2 -translate-y-1/2">
          Αναζήτηση
        </button>
      </form>

      <nav aria-label="Κατηγορίες άρθρων">
        <ul className="flex flex-wrap gap-2">
          <li>
            <Link href="/articles" className="chip" aria-current={!activeCategory && !activeTag ? "true" : undefined}>
              Όλα
            </Link>
          </li>
          {visibleCategories.map((c) => (
            <li key={c.slug}>
              <Link href={`/articles/category/${c.slug}`} className="chip" aria-current={c.slug === activeCategory ? "true" : undefined}>
                {c.title}
                <span className="text-xs opacity-60">{c.count}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {tags.length ? (
        <nav aria-label="Δημοφιλή tags" className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
          <span className="text-xs font-bold uppercase tracking-[0.14em] text-fg-subtle">Tags</span>
          {tags.slice(0, 14).map((t) => (
            <Link
              key={t.slug}
              href={`/articles/tag/${t.slug}`}
              aria-current={t.slug === activeTag ? "true" : undefined}
              className="text-fg-muted transition-colors hover:text-fg aria-[current=true]:font-bold aria-[current=true]:text-brand-text"
            >
              #{t.title}
            </Link>
          ))}
        </nav>
      ) : null}
    </div>
  );
}
