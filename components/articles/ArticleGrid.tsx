import type { ArticleSummary, Paginated } from "@/types/content";
import { ArticleCard } from "@/components/cards/ArticleCard";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/EmptyState";

interface Props {
  result: Paginated<ArticleSummary>;
  hrefFor: (page: number) => string;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function ArticleGrid({ result, hrefFor, emptyTitle = "Δεν βρέθηκαν άρθρα", emptyDescription }: Props) {
  if (!result.items.length) {
    return <EmptyState title={emptyTitle} description={emptyDescription} action={{ href: "/articles", label: "Όλα τα άρθρα" }} />;
  }
  return (
    <>
      <ul className="grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
        {result.items.map((a, i) => (
          <li key={a.id}>
            <ArticleCard article={a} headingLevel="h2" priority={i < 3 && result.page === 1} />
          </li>
        ))}
      </ul>
      <Pagination page={result.page} totalPages={result.totalPages} hrefFor={hrefFor} />
    </>
  );
}
