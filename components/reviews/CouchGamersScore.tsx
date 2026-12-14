import Image from "next/image";
import type { ReviewScoring } from "@/types/content";
import { ScoreBadge } from "@/components/ui/ScoreBadge";
import { scoreLabel } from "@/lib/format";
import { getDictionary, type Locale } from "@/lib/i18n";
import { LOGOS } from "@/lib/site";
import { cn } from "@/lib/cn";

interface Props {
  scoring: Exclude<ReviewScoring, { kind: "pending" }>;
  /** Sample reviews carry illustrative scores. */
  isSample?: boolean;
  className?: string;
  locale?: Locale;
}

/** The branded final score: the recognisable "CouchGamers Score" stamp of every review. */
export function CouchGamersScore({ scoring, isSample, className, locale = "el" }: Props) {
  const legacy = scoring.kind === "legacy";
  const t = getDictionary(locale).score;
  return (
    <div
      className={cn(
        "relative isolate flex w-full max-w-[16rem] flex-col items-center overflow-hidden rounded-lg border border-brand/40 bg-surface-2 px-6 pb-5 pt-6 text-center shadow-pop",
        className,
      )}
    >
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-2/3 bg-[radial-gradient(70%_80%_at_50%_0%,rgb(227_16_28/0.22),transparent_70%)]" />
      <Image src={LOGOS.wordmark.src} width={LOGOS.wordmark.width} height={LOGOS.wordmark.height} alt="" sizes="96px" className="h-7 w-auto" />
      <p className="mt-2 font-display text-[0.6875rem] font-extrabold uppercase tracking-[0.22em] text-brand-text">Score</p>
      <ScoreBadge score={scoring.final} size="lg" className="mt-4" locale={locale} />
      <p className="mt-4 font-display text-lg font-black uppercase tracking-wide text-fg">{isSample ? t.illustrative : scoreLabel(scoring.final, locale)}</p>
      <p className="mt-1 text-xs leading-snug text-fg-subtle">{legacy ? t.legacy : isSample ? t.sampleValues : t.weighted}</p>
    </div>
  );
}
