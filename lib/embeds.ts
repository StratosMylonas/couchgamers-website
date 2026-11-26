import type { VideoPlatform } from "@/types/content";

export interface EmbedInfo {
  platform: VideoPlatform;
  /** Iframe src. For Twitch the `parent` query params are appended client-side. */
  src: string;
  aspect: "16/9" | "9/16";
  /** Official thumbnail URL when it can be derived without an API call. */
  thumbnail?: string;
  id: string;
}

function parse(url: string): URL | null {
  try {
    return new URL(url);
  } catch {
    return null;
  }
}

export function youtubeId(url: string): string | null {
  const u = parse(url);
  if (!u) return null;
  const host = u.hostname.replace(/^www\.|^m\./, "");
  if (host === "youtu.be") return u.pathname.slice(1).split("/")[0] || null;
  if (host !== "youtube.com" && host !== "youtube-nocookie.com") return null;
  if (u.pathname === "/watch") return u.searchParams.get("v");
  const match = u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]{6,})/);
  return match?.[1] ?? null;
}

export function getEmbed(url: string): EmbedInfo | null {
  const u = parse(url);
  if (!u) return null;
  const host = u.hostname.replace(/^www\.|^m\./, "");

  const yt = youtubeId(url);
  if (yt && /^[\w-]{6,20}$/.test(yt)) {
    const isShort = u.pathname.startsWith("/shorts/");
    return {
      platform: "youtube",
      id: yt,
      src: `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0`,
      aspect: isShort ? "9/16" : "16/9",
      thumbnail: `https://i.ytimg.com/vi/${yt}/hqdefault.jpg`,
    };
  }

  if (host === "tiktok.com") {
    const id = u.pathname.match(/\/video\/(\d+)/)?.[1];
    if (id) return { platform: "tiktok", id, src: `https://www.tiktok.com/embed/v2/${id}`, aspect: "9/16" };
    return null;
  }

  if (host === "instagram.com") {
    const m = u.pathname.match(/^\/(reel|reels|p)\/([\w-]+)/);
    if (m?.[2]) {
      const kind = m[1] === "p" ? "p" : "reel";
      return { platform: "instagram", id: m[2], src: `https://www.instagram.com/${kind}/${m[2]}/embed`, aspect: "9/16" };
    }
    return null;
  }

  if (host === "twitch.tv" || host === "clips.twitch.tv") {
    const vod = u.pathname.match(/^\/videos\/(\d+)/)?.[1];
    if (vod) return { platform: "twitch", id: vod, src: `https://player.twitch.tv/?video=v${vod}&autoplay=true`, aspect: "16/9" };
    const clip = host === "clips.twitch.tv" ? u.pathname.slice(1) : u.pathname.match(/\/clip\/([\w-]+)/)?.[1];
    if (clip) return { platform: "twitch", id: clip, src: `https://clips.twitch.tv/embed?clip=${clip}&autoplay=true`, aspect: "16/9" };
    return null;
  }

  return null;
}

export const VIDEO_PLATFORM_LABELS: Record<VideoPlatform, string> = {
  youtube: "YouTube",
  instagram: "Instagram",
  tiktok: "TikTok",
  twitch: "Twitch",
};
