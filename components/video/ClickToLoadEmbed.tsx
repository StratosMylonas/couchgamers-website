"use client";

import Image from "next/image";
import { useState } from "react";
import type { EmbedInfo } from "@/lib/embeds";
import { VIDEO_PLATFORM_LABELS } from "@/lib/embeds";
import { PlayIcon, SOCIAL_ICONS } from "@/components/icons";
import { EmbedFrame } from "./EmbedFrame";
import { cn } from "@/lib/cn";
import type { Locale } from "@/lib/i18n/config";

const COPY = {
  el: { load: (p: string, title: string) => `Φόρτωση video από ${p}: ${title}`, loadFrom: "Φόρτωση από", open: "Άνοιγμα στο" },
  en: { load: (p: string, title: string) => `Load video from ${p}: ${title}`, loadFrom: "Load from", open: "Open on" },
};

interface Props {
  embed: EmbedInfo;
  title: string;
  url: string;
  className?: string;
  locale?: Locale;
}

/** Shows a lightweight preview; the third-party iframe loads only after a click. */
export function ClickToLoadEmbed({ embed, title, url, className, locale = "el" }: Props) {
  const t = COPY[locale];
  const [active, setActive] = useState(false);
  const Icon = SOCIAL_ICONS[embed.platform];
  const platform = VIDEO_PLATFORM_LABELS[embed.platform];
  const portrait = embed.aspect === "9/16";

  return (
    <div className={cn("relative overflow-hidden rounded-md bg-surface-2", portrait ? "mx-auto aspect-[9/16] max-w-[22rem]" : "aspect-video", className)}>
      {active ? (
        <EmbedFrame src={embed.src} title={title} isTwitch={embed.platform === "twitch"} />
      ) : (
        <>
          {embed.thumbnail ? (
            <Image src={embed.thumbnail} alt="" fill sizes="(min-width: 768px) 720px, 100vw" className="object-cover opacity-80" />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-surface-3 to-brand-deep" />
          )}
          <button
            type="button"
            onClick={() => setActive(true)}
            className="group absolute inset-0 flex flex-col items-center justify-center gap-3 text-center"
            aria-label={t.load(platform, title)}
          >
            <span className="grid size-16 place-items-center rounded-full bg-brand-strong text-white shadow-pop transition-transform group-hover:scale-110">
              <PlayIcon className="ml-1 size-7" />
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xs bg-bg/80 px-2.5 py-1 text-xs font-semibold text-fg backdrop-blur">
              <Icon className="size-3.5" /> {t.loadFrom} {platform}
            </span>
          </button>
          <a href={url} target="_blank" rel="noopener noreferrer" className="absolute bottom-3 right-3 rounded-xs bg-bg/80 px-2 py-1 text-xs text-fg-muted hover:text-fg">
            {t.open} {platform}
          </a>
        </>
      )}
    </div>
  );
}
