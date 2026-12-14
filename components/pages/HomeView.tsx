import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { ArticleCard } from "@/components/cards/ArticleCard";
import { ReviewCard } from "@/components/cards/ReviewCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { VideoGrid, isPortrait } from "@/components/video/VideoGrid";
import { ScheduleItem } from "@/components/live/StreamCards";
import { LiveStatusBadge } from "@/components/ui/Badges";
import { ReviewScoreBadge } from "@/components/reviews/ReviewScoreBadge";
import type { ReviewSummary } from "@/types/content";
import { ArrowRightIcon, DownloadIcon, TwitchIcon } from "@/components/icons";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  getArticles,
  getHomeLead,
  getHomePage,
  getPartnershipStats,
  getSchedule,
  getSettings,
  getMediaKit,
  getAboutPage,
  isReview,
} from "@/lib/content";
import { getTwitchStatus } from "@/lib/twitch";
import { buildMetadata } from "@/lib/seo/metadata";
import { webPageJsonLd } from "@/lib/seo/jsonld";
import { SITE_NAME } from "@/lib/site";
import { getDictionary, localePath, type Locale } from "@/lib/i18n";

const COPY = {
  el: {
    featured: "Προτεινόμενα",
    featuredKicker: "Η επιλογή της σύνταξης",
    latest: "Τελευταία άρθρα",
    allArticles: "Όλα τα άρθρα",
    reviewsKicker: "Βαθμολογούμε",
    allReviews: "Όλα τα reviews",
    videos: "Από τα κανάλια μας",
    allVideos: "Όλα τα videos",
    liveNow: "Είμαστε live τώρα.",
    liveTitle: "Τα livestreams μας στο Twitch",
    liveText: "Co-op, horror, νέες κυκλοφορίες και πολλή κουβέντα με το chat. Κάνε follow για να μαθαίνεις πρώτος πότε ανοίγουμε κάμερα.",
    watch: "Δες το stream",
    schedule: "Πρόγραμμα & player",
    follow: "Follow στο Twitch",
    nextStream: "Επόμενο stream",
    noStream: "Δεν έχει ανακοινωθεί ακόμα το επόμενο stream. Οι ανακοινώσεις γίνονται στο Twitch, στο Instagram και στο Discord μας.",
    aboutKicker: "Ποιοι είμαστε",
    meetTeam: "Γνώρισε την ομάδα",
    partnerKicker: "Για brands & publishers",
    partnerships: "Συνεργασίες",
  },
  en: {
    featured: "Featured",
    featuredKicker: "Editor’s pick",
    latest: "Latest articles",
    allArticles: "All articles",
    reviewsKicker: "We score games",
    allReviews: "All reviews",
    videos: "From our channels",
    allVideos: "All videos",
    liveNow: "We’re live right now.",
    liveTitle: "Our livestreams on Twitch",
    liveText: "Co-op, horror, new releases and lots of chatting with the chat. Follow to find out first when we go live.",
    watch: "Watch the stream",
    schedule: "Schedule & player",
    follow: "Follow on Twitch",
    nextStream: "Next stream",
    noStream: "The next stream hasn’t been announced yet. We announce streams on Twitch, Instagram and our Discord.",
    aboutKicker: "Who we are",
    meetTeam: "Meet the team",
    partnerKicker: "For brands & publishers",
    partnerships: "Partnerships",
  },
} satisfies Record<Locale, Record<string, string>>;

export async function homeMetadata(locale: Locale): Promise<Metadata> {
  const settings = await getSettings(locale);
  return buildMetadata({
    title: `${SITE_NAME} — ${settings.tagline}`,
    description: settings.description,
    path: localePath(locale, "/"),
    absoluteTitle: true,
  });
}

/** Home page in either language: same sections and content, with the interface text translated. */
export async function HomeView({ locale }: { locale: Locale }) {
  const [home, settings, lead, schedule, stats, mediaKit, about] = await Promise.all([
    getHomePage(locale),
    getSettings(locale),
    getHomeLead(locale),
    getSchedule(),
    getPartnershipStats(locale),
    getMediaKit(),
    getAboutPage(locale),
  ]);
  const t = COPY[locale];
  const status = await getTwitchStatus(settings.twitchChannel);
  const twitchUrl = `https://www.twitch.tv/${settings.twitchChannel}`;
  const leadIds = lead.map((x) => x.id);
  const latest = await getArticles({ pageSize: 3, excludeIds: leadIds, locale });
  const reviews = home.featuredReviews.filter((r) => !leadIds.includes(r.id));
  const reviewsToShow = reviews.length ? reviews : home.featuredReviews;
  const landscape = home.featuredVideos.filter((v) => !isPortrait(v)).slice(0, 3);
  const portrait = home.featuredVideos.filter((v) => isPortrait(v)).slice(0, 5);
  const [first, ...rest] = lead;
  const nextStream = schedule.upcoming[0];

  return (
    <>
      <Hero home={home} socials={settings.socials} locale={locale} />

      {first ? (
        <section aria-labelledby="featured-title" className="container-site pt-12 sm:pt-16">
          <SectionHeading id="featured-title" title={t.featured} kicker={t.featuredKicker} />
          <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            {isReview(first) ? (
              <ReviewCard review={first} variant="lead" priority headingLevel="h3" locale={locale} />
            ) : (
              <ArticleCard article={first} variant="lead" priority locale={locale} />
            )}
            {rest.length ? (
              <ul className="flex flex-col divide-y divide-line">
                {rest.map((item) => (
                  <li key={item.id} className="py-5 first:pt-0 last:pb-0">
                    {isReview(item) ? <ReviewSideItem review={item} locale={locale} /> : <ArticleCard article={item} variant="compact" locale={locale} />}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </section>
      ) : null}

      {latest.items.length ? (
        <section aria-labelledby="latest-title" className="container-site pt-16 sm:pt-20">
          <SectionHeading
            id="latest-title"
            title={t.latest}
            href="/articles"
            linkLabel={t.allArticles}
          />
          <ul className="grid gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
            {latest.items.map((a) => (
              <li key={a.id}>
                <ArticleCard article={a} locale={locale} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {reviewsToShow.length ? (
        <section aria-labelledby="reviews-title" className="container-site pt-16 sm:pt-20">
          <SectionHeading
            id="reviews-title"
            title="Reviews"
            kicker={t.reviewsKicker}
            href="/reviews"
            linkLabel={t.allReviews}
          />
          {reviewsToShow.length === 1 ? (
            <ReviewCard review={reviewsToShow[0]!} variant="feature" locale={locale} />
          ) : (
            <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
              {reviewsToShow.map((r) => (
                <li key={r.id}>
                  <ReviewCard review={r} locale={locale} />
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}

      {landscape.length || portrait.length ? (
        <section aria-labelledby="videos-title" className="container-site pt-16 sm:pt-20">
          <SectionHeading id="videos-title" title={t.videos} kicker="Videos" href="/videos" linkLabel={t.allVideos} />
          <VideoGrid videos={landscape} layout="landscape" locale={locale} />
          {portrait.length ? <VideoGrid videos={portrait} layout="portrait" locale={locale} className={landscape.length ? "mt-10" : ""} /> : null}
        </section>
      ) : null}

      <section aria-labelledby="live-title" className="container-site pt-16 sm:pt-20">
        <div className="relative isolate overflow-hidden rounded-lg border border-line bg-surface-1">
          <Image
            src="/images/social/twitch/gta-6.jpg"
            alt=""
            fill
            sizes="(min-width: 1280px) 1216px, 100vw"
            className="-z-10 object-cover object-[70%_30%] opacity-35"
          />
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-surface-1 via-surface-1/90 to-surface-1/40" />
          <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-2 lg:items-center">
            <div>
              <div className="flex items-center gap-3">
                <TwitchIcon className="size-6 text-[#a970ff]" />
                <LiveStatusBadge state={status.state} locale={locale} />
              </div>
              <h2 id="live-title" className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
                {status.state === "live" ? t.liveNow : t.liveTitle}
              </h2>
              <p className="mt-3 max-w-lg text-fg-muted">
                {status.state === "live" && status.title ? `${status.title}${status.game ? ` — ${status.game}` : ""}` : t.liveText}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/live" className="btn btn-primary">
                  {status.state === "live" ? t.watch : t.schedule}
                  <ArrowRightIcon />
                </Link>
                <a href={twitchUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
                  {t.follow}
                </a>
              </div>
            </div>
            <div>
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-fg-subtle">{t.nextStream}</p>
              {nextStream ? (
                <ul>
                  <ScheduleItem stream={nextStream} locale={locale} />
                </ul>
              ) : (
                <p className="rounded-md border border-dashed border-line-strong p-5 text-sm text-fg-muted">{t.noStream}</p>
              )}
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="about-title" className="container-site pt-16 sm:pt-20">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="grid grid-cols-2 gap-3">
            {about.creators.slice(0, 2).map((c, i) =>
              c.image ? (
                <div key={c.slug} className={i === 1 ? "translate-y-8" : ""}>
                  <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-surface-2">
                    <Image src={c.image.src} alt={c.image.alt} fill sizes="(min-width: 1024px) 300px, 45vw" className="object-cover" />
                  </div>
                  <p className="mt-2 font-display font-bold">{c.name}</p>
                </div>
              ) : null,
            )}
          </div>
          <div>
            <p className="kicker">{t.aboutKicker}</p>
            <h2 id="about-title" className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
              {home.aboutTitle}
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-fg-muted">{home.aboutText}</p>
            <Link href={localePath(locale, "/about")} className="btn btn-secondary mt-6">
              {t.meetTeam} <ArrowRightIcon />
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="partner-title" className="container-site pt-24">
        <div className="relative overflow-hidden rounded-lg bg-brand-deep px-6 py-10 sm:px-10 sm:py-14">
          <div aria-hidden className="absolute -right-24 -top-24 size-80 rounded-full bg-brand/30 blur-3xl" />
          <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-white/70">{t.partnerKicker}</p>
              <h2 id="partner-title" className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
                {home.partnershipTitle}
              </h2>
              <p className="mt-3 max-w-xl text-white/80">{home.partnershipText}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href={localePath(locale, "/partnerships")} className="btn bg-white text-bg hover:bg-chrome">
                  {t.partnerships}
                </Link>
                <a href={mediaKit.url} className="btn border border-white/30 text-white hover:bg-white/10" download>
                  <DownloadIcon /> Media kit (PDF)
                </a>
              </div>
            </div>
            {stats ? (
              <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-md bg-white/10">
                {stats.stats.slice(0, 4).map((s) => (
                  <div key={s.label} className="bg-brand-deep/90 p-4 sm:p-5">
                    <dt className="text-xs text-white/70">{s.label}</dt>
                    <dd className="mt-1 font-display text-2xl font-black sm:text-3xl">{s.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>
        </div>
      </section>

      <JsonLd data={webPageJsonLd({ path: localePath(locale, "/"), name: SITE_NAME, description: settings.description, locale })} />
    </>
  );
}

function ReviewSideItem({ review, locale }: { review: ReviewSummary; locale: Locale }) {
  return (
    <article className="group relative flex items-center gap-4">
      <div className="min-w-0 flex-1">
        <span className="kicker text-[0.6875rem]">{getDictionary(locale).common.review}</span>
        <h3 className="mt-1 text-[0.9375rem] font-bold leading-snug">
          <Link href={localePath(review.language, `/reviews/${review.slug}`)} className="after:absolute after:inset-0 after:content-['']">
            <span className="link-underline">{review.headline}</span>
          </Link>
        </h3>
      </div>
      <ReviewScoreBadge scoring={review.scoring} size="sm" locale={locale} />
    </article>
  );
}
