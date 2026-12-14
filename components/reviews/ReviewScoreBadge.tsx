import type { ReviewScoring } from "@/types/content";
import { ScoreBadge } from "@/components/ui/ScoreBadge";
import { getDictionary, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/cn";

interface Props {
  scoring: ReviewScoring;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  /** Overrides the verbal label, e.g. "Ενδεικτική" for sample reviews. */
  label?: string;
  className?: string;
  locale?: Locale;
}

/** Score for cards and lists: the ring when scored, a neutral chip while scoring is pending. */
export function ReviewScoreBadge({ scoring, size = "md", showLabel, label, className, locale = "el" }: Props) {
  if (scoring.kind === "pending") {
    return (
      <span
        className={cn(
          "inline-flex items-center rounded-full border border-line-strong bg-bg/85 font-display font-bold uppercase tracking-wide text-fg-muted",
          size === "sm" ? "px-2 py-1 text-[0.625rem]" : "px-3 py-1.5 text-xs",
          className,
        )}
      >
        {getDictionary(locale).score.pending}
      </span>
    );
  }
  return <ScoreBadge score={scoring.final} size={size} showLabel={showLabel} label={label} className={className} locale={locale} />;
}
