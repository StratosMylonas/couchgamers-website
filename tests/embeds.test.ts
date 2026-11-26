import { describe, expect, it } from "vitest";
import { getEmbed, youtubeId } from "@/lib/embeds";

describe("youtube", () => {
  it("extracts ids from common URL shapes", () => {
    expect(youtubeId("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(youtubeId("https://youtu.be/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(youtubeId("https://www.youtube.com/shorts/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(youtubeId("https://www.youtube.com/@couchgamersgr")).toBeNull();
  });

  it("uses the privacy-enhanced domain and portrait aspect for shorts", () => {
    const video = getEmbed("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    expect(video?.src).toContain("youtube-nocookie.com/embed/dQw4w9WgXcQ");
    expect(video?.aspect).toBe("16/9");
    expect(video?.thumbnail).toContain("i.ytimg.com");
    expect(getEmbed("https://www.youtube.com/shorts/dQw4w9WgXcQ")?.aspect).toBe("9/16");
  });
});

describe("other platforms", () => {
  it("supports TikTok videos", () => {
    const e = getEmbed("https://www.tiktok.com/@couchgamers/video/7300000000000000000");
    expect(e?.platform).toBe("tiktok");
    expect(e?.src).toContain("7300000000000000000");
  });

  it("supports Instagram reels", () => {
    const e = getEmbed("https://www.instagram.com/reel/ABC123xyz/");
    expect(e?.platform).toBe("instagram");
    expect(e?.src).toContain("/reel/ABC123xyz/embed");
  });

  it("supports Twitch VODs (parent added client-side)", () => {
    const e = getEmbed("https://www.twitch.tv/videos/123456789");
    expect(e?.platform).toBe("twitch");
    expect(e?.src).toContain("video=v123456789");
    expect(e?.src).not.toContain("parent=");
  });

  it("returns null for channel pages and garbage", () => {
    expect(getEmbed("https://www.tiktok.com/@couchgamers")).toBeNull();
    expect(getEmbed("https://www.twitch.tv/couchgamersgr")).toBeNull();
    expect(getEmbed("not a url")).toBeNull();
  });
});
