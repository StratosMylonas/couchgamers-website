import Link from "next/link";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/icons";
import { cn } from "@/lib/cn";

interface Props {
  page: number;
  totalPages: number;
  /** Builds the href for a page number, preserving current filters. */
  hrefFor: (page: number) => string;
}

function pages(current: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const set = new Set([1, total, current - 1, current, current + 1].filter((p) => p >= 1 && p <= total));
  const sorted = [...set].sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1]! > 1) out.push("…");
    out.push(p);
  });
  return out;
}

export function Pagination({ page, totalPages, hrefFor }: Props) {
  if (totalPages <= 1) return null;
  const base = "inline-flex size-11 items-center justify-center rounded-sm text-sm font-bold transition-colors";
  return (
    <nav aria-label="Σελιδοποίηση" className="mt-12 flex items-center justify-center gap-1.5">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} rel="prev" className={cn(base, "border border-line-strong hover:border-chrome")} aria-label="Προηγούμενη σελίδα">
          <ArrowLeftIcon />
        </Link>
      ) : null}
      {pages(page, totalPages).map((p, i) =>
        p === "…" ? (
          <span key={`gap-${i}`} className="px-1 text-fg-subtle" aria-hidden>
            …
          </span>
        ) : (
          <Link
            key={p}
            href={hrefFor(p)}
            aria-current={p === page ? "page" : undefined}
            aria-label={`Σελίδα ${p}`}
            className={cn(base, p === page ? "bg-fg text-bg" : "text-fg-muted hover:bg-surface-2 hover:text-fg")}
          >
            {p}
          </Link>
        ),
      )}
      {page < totalPages ? (
        <Link href={hrefFor(page + 1)} rel="next" className={cn(base, "border border-line-strong hover:border-chrome")} aria-label="Επόμενη σελίδα">
          <ArrowRightIcon />
        </Link>
      ) : null}
    </nav>
  );
}
