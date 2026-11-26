import "server-only";
import { unstable_cache } from "next/cache";

/**
 * Twitch Helix integration (official API, app access token / client credentials).
 * Requires TWITCH_CLIENT_ID and TWITCH_CLIENT_SECRET. Without them, or when the
 * API fails, the status is "unknown" — the site never guesses that a stream is live.
 */

export type LiveState = "live" | "offline" | "unknown";

export interface TwitchStatus {
  state: LiveState;
  channel: string;
  title?: string;
  game?: string;
  viewers?: number;
  startedAt?: string;
  thumbnail?: string;
  profileImage?: string;
  description?: string;
  displayName?: string;
  checkedAt: string;
  reason?: "not-configured" | "error";
}

export interface TwitchVod {
  id: string;
  title: string;
  url: string;
  thumbnail: string;
  publishedAt: string;
  duration: string;
  views: number;
}

const clientId = process.env.TWITCH_CLIENT_ID;
const clientSecret = process.env.TWITCH_CLIENT_SECRET;

export const isTwitchConfigured = Boolean(clientId && clientSecret);

let tokenCache: { token: string; expiresAt: number } | null = null;

async function getAppToken(): Promise<string> {
  if (tokenCache && tokenCache.expiresAt > Date.now() + 60_000) return tokenCache.token;
  const res = await fetch("https://id.twitch.tv/oauth2/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: clientId!, client_secret: clientSecret!, grant_type: "client_credentials" }),
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) throw new Error(`Twitch token request failed: ${res.status}`);
  const data = (await res.json()) as { access_token: string; expires_in: number };
  tokenCache = { token: data.access_token, expiresAt: Date.now() + data.expires_in * 1000 };
  return data.access_token;
}

async function helix<T>(path: string): Promise<T> {
  const token = await getAppToken();
  const res = await fetch(`https://api.twitch.tv/helix/${path}`, {
    headers: { "Client-Id": clientId!, Authorization: `Bearer ${token}` },
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });
  if (res.status === 401) tokenCache = null;
  if (!res.ok) throw new Error(`Twitch API ${path} failed: ${res.status}`);
  return (await res.json()) as T;
}

function thumb(template: string, width: number, height: number) {
  return template.replace("{width}", String(width)).replace("{height}", String(height)).replace("%{width}", String(width)).replace("%{height}", String(height));
}

async function fetchStatus(channel: string): Promise<TwitchStatus> {
  const checkedAt = new Date().toISOString();
  if (!isTwitchConfigured) return { state: "unknown", channel, checkedAt, reason: "not-configured" };
  try {
    const [streams, users] = await Promise.all([
      helix<{ data: { title: string; game_name: string; viewer_count: number; started_at: string; thumbnail_url: string; type: string }[] }>(
        `streams?user_login=${encodeURIComponent(channel)}`,
      ),
      helix<{ data: { display_name: string; profile_image_url: string; description: string }[] }>(`users?login=${encodeURIComponent(channel)}`),
    ]);
    const stream = streams.data.find((s) => s.type === "live");
    const user = users.data[0];
    return {
      state: stream ? "live" : "offline",
      channel,
      checkedAt,
      title: stream?.title,
      game: stream?.game_name,
      viewers: stream?.viewer_count,
      startedAt: stream?.started_at,
      thumbnail: stream ? thumb(stream.thumbnail_url, 640, 360) : undefined,
      displayName: user?.display_name,
      profileImage: user?.profile_image_url,
      description: user?.description,
    };
  } catch (error) {
    console.error("[twitch] status check failed", error);
    return { state: "unknown", channel, checkedAt, reason: "error" };
  }
}

async function fetchVods(channel: string): Promise<TwitchVod[]> {
  if (!isTwitchConfigured) return [];
  try {
    const users = await helix<{ data: { id: string }[] }>(`users?login=${encodeURIComponent(channel)}`);
    const id = users.data[0]?.id;
    if (!id) return [];
    const videos = await helix<{
      data: { id: string; title: string; url: string; thumbnail_url: string; published_at: string; duration: string; view_count: number }[];
    }>(`videos?user_id=${id}&type=archive&first=6`);
    return videos.data
      .filter((v) => v.thumbnail_url)
      .map((v) => ({
        id: v.id,
        title: v.title,
        url: v.url,
        thumbnail: thumb(v.thumbnail_url, 640, 360),
        publishedAt: v.published_at,
        duration: v.duration,
        views: v.view_count,
      }));
  } catch (error) {
    console.error("[twitch] VOD fetch failed", error);
    return [];
  }
}

/** Cached for 60s so every page view doesn't hit the API, while staying close to real time. */
export const getTwitchStatus = unstable_cache(fetchStatus, ["twitch-status"], { revalidate: 60, tags: ["twitch"] });
export const getTwitchVods = unstable_cache(fetchVods, ["twitch-vods"], { revalidate: 900, tags: ["twitch"] });

/** "3h2m10s" → "3:02:10" */
export function formatTwitchDuration(duration: string): string {
  const h = Number(duration.match(/(\d+)h/)?.[1] ?? 0);
  const m = Number(duration.match(/(\d+)m/)?.[1] ?? 0);
  const s = Number(duration.match(/(\d+)s/)?.[1] ?? 0);
  const pad = (n: number) => String(n).padStart(2, "0");
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}
