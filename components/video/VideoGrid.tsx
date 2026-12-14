import type { Video } from "@/types/content";
import { getEmbed } from "@/lib/embeds";
import { formatShortDate } from "@/lib/format";
import { cn } from "@/lib/cn";
import { VideoCard } from "./VideoCard";
import type { Locale } from "@/lib/i18n/config";

export function isPortrait(video: Video): boolean {
  const embed = getEmbed(video.url);
  if (embed) return embed.aspect === "9/16";
  if (video.thumbnail) return video.thumbnail.height > video.thumbnail.width;
  return video.platform === "tiktok" || video.platform === "instagram";
}

interface Props {
  videos: Video[];
  layout: "landscape" | "portrait";
  className?: string;
  headingLevel?: "h2" | "h3";
  locale?: Locale;
}

export function VideoGrid({ videos, layout, className, headingLevel, locale = "el" }: Props) {
  if (!videos.length) return null;
  return (
    <ul
      className={cn(
        "grid gap-x-4 gap-y-8",
        layout === "landscape" ? "sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5",
        className,
      )}
    >
      {videos.map((video) => (
        <li key={video.id}>
          <VideoCard
            video={video}
            embed={getEmbed(video.url)}
            aspect={layout === "landscape" ? "16/9" : "9/16"}
            dateLabel={video.publishedAt ? formatShortDate(video.publishedAt, locale) : undefined}
            sizes={layout === "landscape" ? "(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" : "(min-width: 1280px) 240px, (min-width: 640px) 33vw, 50vw"}
            headingLevel={headingLevel}
            locale={locale}
          />
        </li>
      ))}
    </ul>
  );
}
