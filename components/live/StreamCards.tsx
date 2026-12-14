import type { Livestream } from "@/types/content";
import { CmsImage } from "@/components/ui/CmsImage";
import { SampleBadge } from "@/components/ui/Badges";
import { CalendarIcon, ClockIcon, ExternalIcon } from "@/components/icons";
import { formatDateTime, formatShortDate, formatTime } from "@/lib/format";
import { TIME_ZONE } from "@/lib/site";
import { LOCALE_META, type Locale } from "@/lib/i18n/config";

const dateParts = (locale: Locale) => {
  const intl = LOCALE_META[locale].intl;
  return {
    day: new Intl.DateTimeFormat(intl, { weekday: "short", timeZone: TIME_ZONE }),
    dayNum: new Intl.DateTimeFormat(intl, { day: "numeric", timeZone: TIME_ZONE }),
    month: new Intl.DateTimeFormat(intl, { month: "short", timeZone: TIME_ZONE }),
  };
};

export function ScheduleItem({ stream, locale = "el" }: { stream: Livestream; locale?: Locale }) {
  const date = stream.scheduledAt ? new Date(stream.scheduledAt) : null;
  const fmt = dateParts(locale);
  return (
    <li className="flex items-stretch gap-4 rounded-md border border-line bg-surface-1 p-4">
      {date ? (
        <div className="flex w-16 shrink-0 flex-col items-center justify-center rounded-sm bg-surface-3 py-2 text-center">
          <span className="text-2xs font-bold uppercase tracking-wider text-brand-text">{fmt.day.format(date)}</span>
          <span className="font-display text-2xl font-black leading-none">{fmt.dayNum.format(date)}</span>
          <span className="text-2xs uppercase text-fg-subtle">{fmt.month.format(date)}</span>
        </div>
      ) : null}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="font-display font-extrabold leading-snug">{stream.title}</h3>
          {stream.isSample ? <SampleBadge locale={locale} /> : null}
        </div>
        {stream.game ? <p className="text-sm text-fg-muted">{stream.game}</p> : null}
        <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-fg-subtle">
          <span className="inline-flex items-center gap-1">
            <CalendarIcon className="size-3.5" />
            <time dateTime={stream.scheduledAt}>{formatDateTime(stream.scheduledAt, locale)}</time>
          </span>
          {stream.durationMinutes ? (
            <span className="inline-flex items-center gap-1">
              <ClockIcon className="size-3.5" /> ~{Math.round(stream.durationMinutes / 60) || 1} {locale === "en" ? "h" : "ώρ."}
            </span>
          ) : null}
        </p>
        {stream.description ? <p className="mt-2 line-clamp-2 text-sm text-fg-muted">{stream.description}</p> : null}
      </div>
      <a
        href={stream.twitchUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="hidden shrink-0 self-center text-sm font-semibold text-fg-muted hover:text-fg sm:inline-flex sm:items-center sm:gap-1"
        aria-label={locale === "en" ? `${stream.title} on Twitch (new tab)` : `${stream.title} στο Twitch (νέα καρτέλα)`}
      >
        Twitch <ExternalIcon className="size-3.5" />
      </a>
    </li>
  );
}

export function PastStreamCard({ stream }: { stream: Livestream }) {
  const href = stream.vodUrl ?? stream.twitchUrl;
  return (
    <article className="group relative">
      <div className="relative aspect-video overflow-hidden rounded-md bg-surface-2">
        {stream.thumbnail ? (
          <CmsImage image={stream.thumbnail} sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw" className="transition-transform duration-500 group-hover:scale-[1.03]" />
        ) : null}
        {stream.isSample ? <SampleBadge className="absolute left-3 top-3 bg-bg/80" /> : null}
      </div>
      <h3 className="mt-3 font-bold leading-snug">
        <a href={href} target="_blank" rel="noopener noreferrer" className="after:absolute after:inset-0 after:content-['']">
          <span className="link-underline">{stream.title}</span>
          <span className="sr-only"> (Twitch, νέα καρτέλα)</span>
        </a>
      </h3>
      <p className="mt-1 text-xs text-fg-subtle">
        {[stream.game !== stream.title ? stream.game : null, stream.scheduledAt ? `${formatShortDate(stream.scheduledAt)} · ${formatTime(stream.scheduledAt)}` : null]
          .filter(Boolean)
          .join(" · ") || "Twitch"}
      </p>
    </article>
  );
}
