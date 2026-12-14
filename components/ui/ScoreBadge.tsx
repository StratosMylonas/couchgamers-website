import { cn } from "@/lib/cn";
import { scoreLabel } from "@/lib/format";
import { formatFinalScore as formatScore } from "@/lib/reviews/framework";
import { getDictionary, type Locale } from "@/lib/i18n";

interface Props {
  score: number;
  max?: number;
  size?: "sm" | "md" | "lg";
  /** Show the verbal label (Εξαιρετικό, Πολύ καλό…) next to/below the number. */
  showLabel?: boolean;
  /** Overrides the verbal label, e.g. for placeholder scores. */
  label?: string;
  className?: string;
  locale?: Locale;
}

const SIZES = {
  sm: { box: 44, stroke: 3.5, text: "text-base", sub: "hidden" },
  md: { box: 64, stroke: 4.5, text: "text-2xl", sub: "text-[9px]" },
  lg: { box: 132, stroke: 7, text: "text-5xl", sub: "text-xs" },
} as const;

/**
 * Ring for a review's final score, always shown with one decimal (e.g. 7,8). The ring is
 * divided into `max` segments and fills proportionally.
 */
export function ScoreBadge({ score, max = 10, size = "md", showLabel = false, label, className, locale = "el" }: Props) {
  const t = getDictionary(locale).score;
  const s = SIZES[size];
  const clamped = Math.max(0, Math.min(max, score));
  const r = (s.box - s.stroke) / 2;
  const c = 2 * Math.PI * r;
  const gap = size === "sm" ? 0 : 2.2;
  const segment = c / max;
  const filled = (clamped / max) * c;

  return (
    <div className={cn("inline-flex items-center gap-3", className)}>
      <div
        className="relative grid shrink-0 place-items-center rounded-full bg-bg/85"
        style={{ width: s.box, height: s.box }}
        role="img"
        aria-label={t.aria(formatScore(clamped, locale), max)}
      >
        <svg width={s.box} height={s.box} viewBox={`0 0 ${s.box} ${s.box}`} className="absolute inset-0 -rotate-90" aria-hidden>
          <circle
            cx={s.box / 2}
            cy={s.box / 2}
            r={r}
            fill="none"
            stroke="var(--color-line-strong)"
            strokeWidth={s.stroke}
            strokeDasharray={gap ? `${segment - gap} ${gap}` : undefined}
          />
          <circle
            cx={s.box / 2}
            cy={s.box / 2}
            r={r}
            fill="none"
            stroke="var(--color-brand)"
            strokeWidth={s.stroke}
            strokeDasharray={`${filled} ${c}`}
            strokeLinecap="butt"
          />
          {gap ? (
            <circle
              cx={s.box / 2}
              cy={s.box / 2}
              r={r}
              fill="none"
              stroke="var(--color-bg)"
              strokeWidth={s.stroke + 1}
              strokeDasharray={`${gap} ${segment - gap}`}
              strokeDashoffset={gap - segment}
            />
          ) : null}
        </svg>
        <span className={cn("relative font-display font-black leading-none tabular-nums text-fg", s.text)} aria-hidden>
          {formatScore(clamped, locale)}
        </span>
      </div>
      {showLabel ? (
        <div className="leading-tight" aria-hidden>
          <div className="font-display text-sm font-extrabold uppercase tracking-wide text-fg">{label ?? scoreLabel(clamped, locale)}</div>
          <div className="text-xs text-fg-subtle">{t.outOf(max)}</div>
        </div>
      ) : null}
    </div>
  );
}
