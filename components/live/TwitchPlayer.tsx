"use client";

import Image from "next/image";
import { useState } from "react";
import { PlayIcon, TwitchIcon } from "@/components/icons";
import { useTwitchParents, withTwitchParents } from "@/components/video/EmbedFrame";
import { cn } from "@/lib/cn";

interface Props {
  channel: string;
  live: boolean;
  /** Live preview from the Twitch API (only present while live). */
  thumbnail?: string;
  title?: string;
}

/**
 * Click-to-load Twitch player + optional chat. Nothing from Twitch is loaded
 * until the visitor asks for it, which keeps the page fast and avoids
 * third-party requests by default.
 */
export function TwitchPlayer({ channel, live, thumbnail, title }: Props) {
  const [active, setActive] = useState(false);
  const [chat, setChat] = useState(false);
  const parents = useTwitchParents();

  const playerSrc = parents
    ? withTwitchParents(`https://player.twitch.tv/?channel=${encodeURIComponent(channel)}&autoplay=true&muted=false`, parents)
    : null;
  const chatSrc = parents ? withTwitchParents(`https://www.twitch.tv/embed/${encodeURIComponent(channel)}/chat?darkpopout`, parents) : null;

  return (
    <div className={cn("grid gap-4", chat && active && "lg:grid-cols-[minmax(0,1fr)_22rem]")}>
      <div className="relative aspect-video overflow-hidden rounded-md border border-line bg-surface-2">
        {active && playerSrc ? (
          <iframe
            src={playerSrc}
            title={`Twitch player: ${channel}`}
            className="absolute inset-0 size-full"
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => setActive(true)}
            className="group absolute inset-0 flex size-full flex-col items-center justify-center gap-4 text-center"
            aria-label={live ? `Φόρτωσε το live stream${title ? `: ${title}` : ""}` : "Φόρτωσε τον Twitch player"}
          >
            {thumbnail ? (
              <Image src={thumbnail} alt="" fill sizes="(min-width: 1024px) 900px, 100vw" className="object-cover opacity-70" unoptimized />
            ) : (
              <span className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(145,70,255,0.18),transparent_60%)]" aria-hidden />
            )}
            <span className="relative flex size-20 items-center justify-center rounded-full bg-brand text-white shadow-lg transition-transform group-hover:scale-105">
              <PlayIcon className="ml-1 size-8" />
            </span>
            <span className="relative max-w-md px-6 text-sm font-semibold text-fg">
              {live ? "Πάτα για να δεις το live" : "Πάτα για να φορτώσεις τον Twitch player"}
            </span>
            <span className="relative px-6 text-xs text-fg-subtle">Ο player φορτώνεται από το twitch.tv μόνο όταν πατήσεις.</span>
          </button>
        )}
      </div>

      {chat && active && chatSrc ? (
        <div className="relative h-[28rem] overflow-hidden rounded-md border border-line bg-surface-1 lg:h-auto">
          <iframe src={chatSrc} title={`Twitch chat: ${channel}`} className="absolute inset-0 size-full" />
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-3 lg:col-span-full">
        {active ? (
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setChat((c) => !c)} aria-pressed={chat}>
            {chat ? "Απόκρυψη chat" : "Εμφάνιση chat"}
          </button>
        ) : null}
        <a href={`https://www.twitch.tv/${channel}`} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
          <TwitchIcon className="size-4" /> Άνοιγμα στο Twitch
        </a>
      </div>
    </div>
  );
}
