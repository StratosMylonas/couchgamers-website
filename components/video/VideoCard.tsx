"use client";

import Image from "next/image";
import { useState } from "react";
import type { ImageData, Video } from "@/types/content";
import type { EmbedInfo } from "@/lib/embeds";
import { VIDEO_PLATFORM_LABELS } from "@/lib/embeds";
import { ExternalIcon, PlayIcon, SOCIAL_ICONS } from "@/components/icons";
import { SampleBadge } from "@/components/ui/Badges";
import { EmbedFrame } from "./EmbedFrame";
import { cn } from "@/lib/cn";
import type { Locale } from "@/lib/i18n/config";

const COPY = {
  el: {
    play: (title: string) => `Αναπαραγωγή: ${title}`,
    open: (title: string, platform: string) => `${title} — άνοιγμα στο ${platform} (νέα καρτέλα)`,
    watchOn: (title: string, platform: string) => `Δες το «${title}» στο ${platform} (νέα καρτέλα)`,
  },
  en: {
    play: (title: string) => `Play: ${title}`,
    open: (title: string, platform: string) => `${title} — open on ${platform} (new tab)`,
    watchOn: (title: string, platform: string) => `Watch “${title}” on ${platform} (new tab)`,
  },
};

interface Props {
  video: Video;
  embed: EmbedInfo | null;
  /** Visual aspect of the card; defaults to the embed/platform aspect. */
  aspect?: "16/9" | "9/16";
  dateLabel?: string;
  sizes?: string;
  className?: string;
  headingLevel?: "h2" | "h3";
  locale?: Locale;
}

function Thumb({ image, fallback, title, sizes }: { image?: ImageData; fallback?: string; title: string; sizes: string }) {
  if (image) {
    const pos = image.hotspot ? `${image.hotspot.x * 100}% ${image.hotspot.y * 100}%` : undefined;
    return <Image src={image.src} alt={image.alt || title} fill sizes={sizes} className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" style={pos ? { objectPosition: pos } : undefined} />;
  }
  if (fallback) return <Image src={fallback} alt={title} fill sizes={sizes} className="object-cover" />;
  return <div className="absolute inset-0 bg-gradient-to-br from-surface-3 to-brand-deep" />;
}

export function VideoCard({ video, embed, aspect, dateLabel, sizes = "(min-width: 1024px) 25vw, 50vw", className, headingLevel: H = "h3", locale = "el" }: Props) {
  const t = COPY[locale];
  const [playing, setPlaying] = useState(false);
  const ratio = aspect ?? embed?.aspect ?? (video.platform === "youtube" || video.platform === "twitch" ? "16/9" : "9/16");
  const Icon = SOCIAL_ICONS[video.platform];
  const platform = VIDEO_PLATFORM_LABELS[video.platform];

  return (
    <article className={cn("group flex flex-col", className)}>
      <div className={cn("relative overflow-hidden rounded-md bg-surface-2", ratio === "9/16" ? "aspect-[9/16]" : "aspect-video")}>
        {playing && embed ? (
          <EmbedFrame src={embed.src} title={video.title} isTwitch={embed.platform === "twitch"} />
        ) : (
          <>
            <Thumb image={video.thumbnail} fallback={embed?.thumbnail} title={video.title} sizes={sizes} />
            <div className="absolute inset-0 bg-gradient-to-t from-bg/80 via-transparent to-transparent" aria-hidden />
            <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-xs bg-bg/80 px-2 py-1 text-xs font-bold text-fg backdrop-blur">
              <Icon className="size-3.5" />
              {platform}
            </span>
            {video.isSample ? <SampleBadge className="absolute right-3 top-3 bg-bg/80" locale={locale} /> : null}
            {embed ? (
              <button
                type="button"
                onClick={() => setPlaying(true)}
                className="absolute inset-0 grid place-items-center"
                aria-label={t.play(video.title)}
              >
                <span className="grid size-14 place-items-center rounded-full bg-brand-strong text-white shadow-pop transition-transform group-hover:scale-110">
                  <PlayIcon className="ml-0.5 size-6" />
                </span>
              </button>
            ) : (
              <a
                href={video.url}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute inset-0 grid place-items-center"
                aria-label={t.open(video.title, platform)}
              >
                <span className="grid size-14 place-items-center rounded-full bg-bg/70 text-white ring-1 ring-white/20 backdrop-blur transition-transform group-hover:scale-110">
                  <PlayIcon className="ml-0.5 size-6" />
                </span>
              </a>
            )}
          </>
        )}
      </div>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <H className="text-[0.9375rem] font-bold leading-snug text-fg">{video.title}</H>
          <p className="mt-1 text-xs text-fg-subtle">
            {[video.category, dateLabel].filter(Boolean).join(" · ")}
          </p>
        </div>
        <a
          href={video.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-sm text-fg-subtle transition-colors hover:bg-surface-2 hover:text-fg"
          aria-label={t.watchOn(video.title, platform)}
        >
          <ExternalIcon className="size-4" />
        </a>
      </div>
    </article>
  );
}
