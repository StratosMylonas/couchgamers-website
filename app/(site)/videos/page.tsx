import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { VideoGrid, isPortrait } from "@/components/video/VideoGrid";
import { JsonLd } from "@/components/seo/JsonLd";
import { getFilteredVideos, getSettings, getVideoCategories, getVideos } from "@/lib/content";
import { VIDEO_PLATFORM_LABELS } from "@/lib/embeds";
import { buildMetadata } from "@/lib/seo/metadata";
import { videoJsonLd, webPageJsonLd } from "@/lib/seo/jsonld";
import { buildHref, param, type SearchParams } from "@/lib/params";
import type { VideoPlatform } from "@/types/content";

const DESCRIPTION =
  "Τα videos των CouchGamers από YouTube, TikTok, Instagram Reels και Twitch — gaming, χιούμορ, αφιερώματα και highlights από τα streams.";

const PLATFORMS: VideoPlatform[] = ["youtube", "tiktok", "instagram", "twitch"];

export async function generateMetadata({ searchParams }: { searchParams: Promise<SearchParams> }): Promise<Metadata> {
  const sp = await searchParams;
  const filtered = Boolean(param(sp, "platform") || param(sp, "category"));
  return buildMetadata({ title: "Videos", description: DESCRIPTION, path: "/videos", noIndex: filtered });
}

export default async function VideosPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const platformParam = param(sp, "platform");
  const platform = PLATFORMS.find((p) => p === platformParam);
  const category = param(sp, "category");

  const [all, videos, categories, settings] = await Promise.all([getVideos(), getFilteredVideos(platform, category), getVideoCategories(), getSettings()]);
  const presentPlatforms = PLATFORMS.filter((p) => all.some((v) => v.platform === p));
  const featured = !platform && !category ? videos.filter((v) => v.featured && !isPortrait(v)).slice(0, 3) : [];
  const featuredIds = new Set(featured.map((v) => v.id));
  const landscape = videos.filter((v) => !isPortrait(v) && !featuredIds.has(v.id));
  const portrait = videos.filter(isPortrait);
  const channelLinks = settings.socials.filter((s) => ["youtube", "tiktok", "instagram", "twitch", "facebook"].includes(s.platform));

  return (
    <>
      <PageHeader title="Videos" kicker="Από τα κανάλια μας" description={DESCRIPTION} breadcrumbs={[{ name: "Videos", href: "/videos" }]}>
        <div className="space-y-4">
          <nav aria-label="Πλατφόρμα">
            <ul className="flex flex-wrap gap-2">
              <li>
                <Link href={buildHref("/videos", { category })} className="chip" aria-current={!platform ? "true" : undefined}>
                  Όλες οι πλατφόρμες
                </Link>
              </li>
              {presentPlatforms.map((p) => (
                <li key={p}>
                  <Link href={buildHref("/videos", { platform: p, category })} className="chip" aria-current={platform === p ? "true" : undefined}>
                    {VIDEO_PLATFORM_LABELS[p]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          {categories.length > 1 ? (
            <nav aria-label="Κατηγορία video" className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-fg-subtle">Κατηγορία</span>
              <Link
                href={buildHref("/videos", { platform })}
                aria-current={!category ? "true" : undefined}
                className="text-fg-muted hover:text-fg aria-[current=true]:font-bold aria-[current=true]:text-brand-text"
              >
                Όλες
              </Link>
              {categories.map((c) => (
                <Link
                  key={c}
                  href={buildHref("/videos", { platform, category: c })}
                  aria-current={category === c ? "true" : undefined}
                  className="text-fg-muted hover:text-fg aria-[current=true]:font-bold aria-[current=true]:text-brand-text"
                >
                  {c}
                </Link>
              ))}
            </nav>
          ) : null}
        </div>
      </PageHeader>

      <div className="container-site space-y-16 py-10 sm:py-14">
        {!videos.length ? (
          <EmptyState title="Δεν βρέθηκαν videos" description="Δοκίμασε άλλη πλατφόρμα ή κατηγορία." action={{ href: "/videos", label: "Όλα τα videos" }} />
        ) : null}

        {featured.length ? (
          <section aria-labelledby="featured-heading">
            <SectionHeading id="featured-heading" title="Προτεινόμενα" kicker="Η επιλογή μας" />
            <VideoGrid videos={featured} layout="landscape" className="mt-8" />
          </section>
        ) : null}

        {landscape.length ? (
          <section aria-labelledby="landscape-heading">
            <SectionHeading id="landscape-heading" title="Videos & VODs" kicker="YouTube · Twitch" />
            <VideoGrid videos={landscape} layout="landscape" className="mt-8" />
          </section>
        ) : null}

        {portrait.length ? (
          <section aria-labelledby="portrait-heading">
            <SectionHeading id="portrait-heading" title="Shorts, Reels & TikToks" kicker="Κάθετα videos" />
            <VideoGrid videos={portrait} layout="portrait" className="mt-8" />
          </section>
        ) : null}

        <section aria-labelledby="channels-heading" className="rounded-lg border border-line bg-surface-1 p-6 sm:p-10">
          <h2 id="channels-heading" className="text-2xl font-extrabold">
            Μη χάνεις κανένα video
          </h2>
          <p className="mt-2 max-w-2xl text-fg-muted">
            Τα videos παίζουν απευθείας από την κάθε πλατφόρμα μόνο όταν πατήσεις play — μέχρι τότε δεν φορτώνεται τίποτα
            από τρίτους. Κάνε follow για να βλέπεις πρώτος τα καινούρια.
          </p>
          <SocialLinks links={channelLinks} variant="buttons" className="mt-6" />
        </section>
      </div>

      <JsonLd data={[webPageJsonLd({ path: "/videos", name: "Videos", description: DESCRIPTION, type: "CollectionPage" }), ...videoJsonLd(videos)]} />
    </>
  );
}
