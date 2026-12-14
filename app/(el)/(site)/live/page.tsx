import type { Metadata } from "next";
import Image from "next/image";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { LiveStatusBadge } from "@/components/ui/Badges";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TwitchPlayer } from "@/components/live/TwitchPlayer";
import { PastStreamCard, ScheduleItem } from "@/components/live/StreamCards";
import { JsonLd } from "@/components/seo/JsonLd";
import { getSchedule, getSettings } from "@/lib/content";
import { formatTwitchDuration, getTwitchStatus, getTwitchVods } from "@/lib/twitch";
import { formatDateTime, formatShortDate, formatTime } from "@/lib/format";
import { buildMetadata } from "@/lib/seo/metadata";
import { webPageJsonLd } from "@/lib/seo/jsonld";

export const revalidate = 60;

const DESCRIPTION =
  "Τα livestreams των CouchGamers στο Twitch: δες αν είμαστε live, το πρόγραμμα των επόμενων streams και τα πρόσφατα VODs.";

export const metadata: Metadata = buildMetadata({ title: "Live στο Twitch", description: DESCRIPTION, path: "/live" });

export default async function LivePage() {
  const settings = await getSettings();
  const channel = settings.twitchChannel;
  const [status, vods, schedule] = await Promise.all([getTwitchStatus(channel), getTwitchVods(channel), getSchedule()]);
  const live = status.state === "live";
  const next = schedule.upcoming[0];

  return (
    <>
      <header className="border-b border-line">
        <div className="container-site py-8 sm:py-12">
          <Breadcrumbs items={[{ name: "Live", href: "/live" }]} className="mb-6" />
          <div className="flex flex-wrap items-center gap-3">
            <LiveStatusBadge state={status.state} />
            <span className="text-sm text-fg-subtle">twitch.tv/{channel}</span>
          </div>
          <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">
            {live ? "Είμαστε live τώρα!" : "Livestreams στο Twitch"}
          </h1>
          <div className="mt-4 max-w-2xl text-lg leading-relaxed text-fg-muted" role="status">
            {live ? (
              <p>
                <strong className="text-fg">{status.title}</strong>
                {status.game ? <> · {status.game}</> : null}
                {typeof status.viewers === "number" ? <> · {status.viewers.toLocaleString("el-GR")} θεατές</> : null}
                {status.startedAt ? <> · από τις {formatTime(status.startedAt)}</> : null}
              </p>
            ) : status.state === "offline" ? (
              <p>
                Αυτή τη στιγμή είμαστε offline.{" "}
                {next ? (
                  <>
                    Επόμενο stream: <strong className="text-fg">{formatDateTime(next.scheduledAt)}</strong> — {next.title}.
                  </>
                ) : (
                  "Κάνε follow στο Twitch για να ειδοποιηθείς μόλις ανοίξουμε stream."
                )}
              </p>
            ) : (
              <p>
                Δεν μπορούμε να επιβεβαιώσουμε αυτή τη στιγμή αν είμαστε live. Πάτα play στον player ή άνοιξε το κανάλι μας
                στο Twitch για να δεις την τρέχουσα κατάσταση.
              </p>
            )}
          </div>
        </div>
      </header>

      <div className="container-site space-y-16 py-10 sm:py-14">
        <section aria-label="Twitch player">
          <TwitchPlayer channel={channel} live={live} thumbnail={live ? status.thumbnail : undefined} title={status.title} />
          {status.state !== "unknown" ? (
            <p className="mt-3 text-xs text-fg-subtle">
              Η κατάσταση ελέγχεται μέσω του επίσημου Twitch API και ανανεώνεται περίπου κάθε λεπτό.
            </p>
          ) : null}
        </section>

        <section aria-labelledby="schedule-heading">
          <SectionHeading id="schedule-heading" title="Πρόγραμμα streams" kicker="Επόμενα" />
          {schedule.upcoming.length ? (
            <ul className="mt-8 grid gap-3 lg:grid-cols-2">
              {schedule.upcoming.map((s) => (
                <ScheduleItem key={s.id} stream={s} />
              ))}
            </ul>
          ) : (
            <p className="mt-8 max-w-2xl rounded-md border border-dashed border-line-strong p-6 text-fg-muted">
              Δεν έχουμε ανακοινώσει ακόμα τα επόμενα streams. Κάνε follow στο Twitch ή μπες στο Discord για να ενημερωθείς
              μόλις κλειδώσει το πρόγραμμα.
            </p>
          )}
        </section>

        {vods.length ? (
          <section aria-labelledby="vods-heading">
            <SectionHeading id="vods-heading" title="Πρόσφατα VODs" kicker="Από το Twitch" href={`https://www.twitch.tv/${channel}/videos`} linkLabel="Όλα στο Twitch" />
            <ul className="mt-8 grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {vods.map((v) => (
                <li key={v.id}>
                  <article className="group relative">
                    <div className="relative aspect-video overflow-hidden rounded-md bg-surface-2">
                      <Image src={v.thumbnail} alt="" fill sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                      <span className="absolute bottom-2 right-2 rounded-xs bg-bg/85 px-1.5 py-0.5 text-xs font-semibold tabular-nums">{formatTwitchDuration(v.duration)}</span>
                    </div>
                    <h3 className="mt-3 font-bold leading-snug">
                      <a href={v.url} target="_blank" rel="noopener noreferrer" className="after:absolute after:inset-0 after:content-['']">
                        <span className="link-underline">{v.title}</span>
                        <span className="sr-only"> (Twitch, νέα καρτέλα)</span>
                      </a>
                    </h3>
                    <p className="mt-1 text-xs text-fg-subtle">
                      <time dateTime={v.publishedAt}>{formatShortDate(v.publishedAt)}</time>
                    </p>
                  </article>
                </li>
              ))}
            </ul>
          </section>
        ) : schedule.past.length ? (
          <section aria-labelledby="past-heading">
            <SectionHeading id="past-heading" title="Πρόσφατα streams" kicker="Αρχείο" href={`https://www.twitch.tv/${channel}/videos`} linkLabel="VODs στο Twitch" />
            <ul className="mt-8 grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
              {schedule.past.map((s) => (
                <li key={s.id}>
                  <PastStreamCard stream={s} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
      <JsonLd data={webPageJsonLd({ path: "/live", name: "Live στο Twitch", description: DESCRIPTION })} />
    </>
  );
}
