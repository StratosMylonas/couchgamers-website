import Link from "next/link";
import type { PillarScore } from "@/lib/reviews/framework";
import { formatCategoryScore, pillarTitle } from "@/lib/reviews/framework";
import { getDictionary, localePath, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/cn";

interface Props {
  breakdown: PillarScore[];
  showMethodologyLink?: boolean;
  className?: string;
  locale?: Locale;
}

/** One hint for all category weights: on hover, or on focus/tap for keyboard and touch. */
function WeightsHint({ breakdown, locale }: { breakdown: PillarScore[]; locale: Locale }) {
  const t = getDictionary(locale).score;
  return (
    <span className="group/hint inline-flex">
      <button
        type="button"
        aria-label={`${t.weightsAria}: ${breakdown.map((r) => `${pillarTitle(r.key, locale)} ${r.weight}%`).join(", ")}`}
        className="block size-4 rounded-full text-fg-subtle transition-colors hover:text-fg focus-visible:text-fg"
      >
        <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.25} strokeLinecap="round" aria-hidden>
          <circle cx="8" cy="8" r="7.25" className="opacity-60" />
          <path d="M6.3 6.3a1.75 1.75 0 1 1 2.55 1.55c-.5.27-.85.7-.85 1.2v.2" strokeWidth={1.5} />
          <circle cx="8" cy="11.3" r="0.15" strokeWidth={1.6} />
        </svg>
      </button>
      <span
        aria-hidden
        className="pointer-events-none absolute left-0 top-full z-10 mt-2 w-full max-w-72 rounded-md border border-line-strong bg-surface-3 p-3 font-sans text-xs font-normal normal-case tracking-normal text-fg opacity-0 shadow-lg transition-opacity duration-150 group-hover/hint:opacity-100 group-focus-within/hint:opacity-100"
      >
        <span className="mb-2 block font-semibold">{t.weightsTitle}</span>
        {breakdown.map((r) => (
          <span key={r.key} className="flex justify-between gap-3 py-0.5 text-fg-muted">
            <span>{pillarTitle(r.key, locale)}</span>
            <span className="font-semibold tabular-nums text-fg">{r.weight}%</span>
          </span>
        ))}
      </span>
    </span>
  );
}

/** The six-category breakdown: name, bar and score. N/A is shown as such, never as 0. */
export function ScoreBreakdown({ breakdown, showMethodologyLink = true, className, locale = "el" }: Props) {
  const t = getDictionary(locale).score;
  return (
    <div className={className}>
      <p className="relative mb-3 flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-[0.16em] text-fg-subtle">
        {t.breakdown}
        <WeightsHint breakdown={breakdown} locale={locale} />
      </p>
      <ul className="space-y-3">
        {breakdown.map((row) => (
          <li key={row.key}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="min-w-0 font-semibold text-fg-muted">{pillarTitle(row.key, locale)}</span>
              <span className={cn("shrink-0 font-display font-extrabold tabular-nums", row.notApplicable ? "text-fg-subtle" : "text-fg")}>
                {row.notApplicable ? "N/A" : row.score !== null ? formatCategoryScore(row.score, locale) : "—"}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-3" aria-hidden>
              {row.score !== null ? (
                <div className="h-full rounded-full bg-gradient-to-r from-brand-strong to-brand" style={{ width: `${row.score * 10}%` }} />
              ) : row.notApplicable ? (
                <div className="h-full w-full bg-[repeating-linear-gradient(135deg,var(--color-line-strong)_0_4px,transparent_4px_8px)]" />
              ) : null}
            </div>
          </li>
        ))}
      </ul>
      {showMethodologyLink ? (
        <p className="mt-4 text-xs leading-relaxed text-fg-subtle">
          {t.breakdownNote}{" "}
          <Link href={localePath(locale, "/reviews/methodology")} className="font-semibold text-fg-muted underline underline-offset-2 hover:text-fg">
            {t.howWeScore}
          </Link>
        </p>
      ) : null}
    </div>
  );
}
