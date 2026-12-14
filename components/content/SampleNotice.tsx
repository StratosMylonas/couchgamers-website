import { getDictionary, type Locale } from "@/lib/i18n";

export function SampleNotice({ kind = "article", locale = "el" }: { kind?: "article" | "review"; locale?: Locale }) {
  const t = getDictionary(locale).common;
  return (
    <aside role="note" className="rounded-md border border-warning/40 bg-warning/10 px-5 py-4 text-sm leading-relaxed text-fg-muted">
      <p className="font-bold text-warning">{t.sampleNoticeTitle}</p>
      <p className="mt-1">{t.sampleNotice(kind)}</p>
    </aside>
  );
}
