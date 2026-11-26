"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** Twitch requires every embedding hostname as a `parent` parameter. */
export function useTwitchParents(): string[] | null {
  const host = useSyncExternalStore(
    subscribe,
    () => window.location.hostname,
    () => null,
  );
  if (!host) return null;
  const configured = (process.env.NEXT_PUBLIC_TWITCH_PARENTS ?? "")
    .split(",")
    .map((h) => h.trim())
    .filter(Boolean);
  return [...new Set([host, ...configured])];
}

export function withTwitchParents(src: string, parents: string[]): string {
  const url = new URL(src);
  parents.forEach((p) => url.searchParams.append("parent", p));
  return url.toString();
}

interface Props {
  src: string;
  title: string;
  isTwitch?: boolean;
  className?: string;
}

export function EmbedFrame({ src, title, isTwitch, className }: Props) {
  const parents = useTwitchParents();
  if (isTwitch && !parents) return null;
  const finalSrc = isTwitch && parents ? withTwitchParents(src, parents) : src;
  return (
    <iframe
      src={finalSrc}
      title={title}
      className={className ?? "absolute inset-0 size-full"}
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
      allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
      loading="lazy"
    />
  );
}
