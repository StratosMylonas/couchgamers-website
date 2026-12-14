import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CmsImage } from "@/components/ui/CmsImage";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { PillarGrid } from "@/components/ui/PillarGrid";
import { DownloadIcon, ExternalIcon, MailIcon, SOCIAL_ICONS } from "@/components/icons";
import { JsonLd } from "@/components/seo/JsonLd";
import { getMediaKit, getPartnershipStats, getPartnershipsPage, getSettings } from "@/lib/content";
import { formatBytes, formatDate } from "@/lib/format";
import { buildMetadata, truncate } from "@/lib/seo/metadata";
import { webPageJsonLd } from "@/lib/seo/jsonld";
import { getDictionary, localePath, type Locale } from "@/lib/i18n";

const COPY = {
  el: {
    metaTitle: "Συνεργασίες & media kit",
    metaPrefix: "Συνεργασίες με τους CouchGamers: ",
    crumb: "Συνεργασίες",
    kicker: "Για brands, publishers & agencies",
    request: "Ζήτα πρόταση συνεργασίας",
    numbers: "Τα νούμερα",
    source: "Πηγή",
    updated: "Τελευταία ενημέρωση",
    audience: "Το κοινό μας",
    capabilities: "Τι κάνουμε καλά",
    capabilitiesKicker: "Δυνατότητες",
    platforms: "Πού θα εμφανιστεί η καμπάνια σας",
    platformsKicker: "Πλατφόρμες",
    formats: "Μορφές συνεργασίας",
    campaigns: "Προηγούμενες συνεργασίες",
    seeCampaign: "Δες την καμπάνια",
    talk: "Πάμε να το συζητήσουμε;",
    talkText: "Πείτε μας για το προϊόν, το χρονοδιάγραμμα και τους στόχους σας και θα σας στείλουμε πρόταση προσαρμοσμένη στην καμπάνια.",
    rates: "Οι τιμές διαμορφώνονται ανά project και δίνονται κατόπιν επικοινωνίας.",
    form: "Φόρμα συνεργασίας",
    mailSubject: "Πρόταση συνεργασίας",
    downloadKit: "Κατέβασε το media kit",
  },
  en: {
    metaTitle: "Partnerships & media kit",
    metaPrefix: "Partner with CouchGamers: ",
    crumb: "Partnerships",
    kicker: "For brands, publishers & agencies",
    request: "Request a proposal",
    numbers: "The numbers",
    source: "Source",
    updated: "Last updated",
    audience: "Our audience",
    capabilities: "What we do well",
    capabilitiesKicker: "Capabilities",
    platforms: "Where your campaign will appear",
    platformsKicker: "Platforms",
    formats: "Partnership formats",
    campaigns: "Past partnerships",
    seeCampaign: "See the campaign",
    talk: "Shall we talk?",
    talkText: "Tell us about the product, the timeline and your goals, and we’ll send a proposal tailored to the campaign. Our content is in Greek and reaches a Greek-speaking audience.",
    rates: "Rates are set per project and shared on request.",
    form: "Partnership form",
    mailSubject: "Partnership proposal",
    downloadKit: "Download the media kit",
  },
} satisfies Record<Locale, Record<string, string>>;

export async function partnershipsMetadata(locale: Locale): Promise<Metadata> {
  const page = await getPartnershipsPage(locale);
  const t = COPY[locale];
  return buildMetadata({
    title: t.metaTitle,
    description: `${t.metaPrefix}${page.intro}`,
    path: localePath(locale, "/partnerships"),
    image: page.heroImage,
  });
}

export async function PartnershipsView({ locale }: { locale: Locale }) {
  const [page, stats, kit, settings] = await Promise.all([
    getPartnershipsPage(locale),
    getPartnershipStats(locale),
    getMediaKit(),
    getSettings(locale),
  ]);
  const t = COPY[locale];
  const newTab = getDictionary(locale).a11y.newTab;
  const path = localePath(locale, "/partnerships");
  const contactHref = `${localePath(locale, "/contact")}?topic=partnership`;
  const platformLinks = settings.socials.filter((s) => s.platform !== "email" && s.platform !== "discord");
  const { campaigns } = page;
  const kitSize = kit.sizeBytes ? `, ${formatBytes(kit.sizeBytes, locale)}` : "";

  return (
    <>
      <header className="relative isolate overflow-hidden border-b border-line">
        {page.heroImage ? (
          <div className="absolute inset-0 -z-10" aria-hidden>
            <CmsImage image={page.heroImage} sizes="100vw" alt="" priority className="opacity-25" />
            <div className="absolute inset-0 bg-gradient-to-r from-bg via-bg/90 to-bg/40" />
          </div>
        ) : null}
        <div className="container-site py-8 sm:py-14">
          <Breadcrumbs items={[{ name: t.crumb, href: path }]} className="mb-8" locale={locale} />
          <p className="kicker mb-3">{t.kicker}</p>
          <h1 className="max-w-3xl text-balance text-4xl font-black leading-[1.08] tracking-tight sm:text-6xl">{page.title}</h1>
          <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-fg-muted">{page.intro}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={contactHref} className="btn btn-primary">
              {t.request}
            </Link>
            {kit.url ? (
              <a href={kit.url} className="btn btn-secondary" download={kit.fileName ?? true}>
                <DownloadIcon className="size-4" /> Media kit (PDF{kitSize})
              </a>
            ) : null}
          </div>
        </div>
      </header>

      <div className="container-site space-y-20 py-14 sm:py-20">
        {stats ? (
          <section aria-labelledby="stats-heading">
            <SectionHeading id="stats-heading" title={t.numbers} kicker="Reach" />
            <ul className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-3 lg:grid-cols-5">
              {stats.stats.map((s) => {
                const Icon = s.platform ? SOCIAL_ICONS[s.platform] : null;
                return (
                  <li key={s.label} className="bg-bg p-5">
                    {Icon ? <Icon className="size-5 text-fg-subtle" /> : null}
                    <p className="mt-3 font-display text-3xl font-black tabular-nums tracking-tight">{s.value}</p>
                    <p className="mt-1 text-sm text-fg-muted">{s.label}</p>
                    {s.note ? <p className="mt-1 text-xs text-fg-subtle">{s.note}</p> : null}
                  </li>
                );
              })}
            </ul>
            {stats.source || stats.updatedAt ? (
              <p className="mt-3 text-xs text-fg-subtle">
                {t.source}: {stats.source ?? "CouchGamersGR"}
                {stats.updatedAt ? ` · ${t.updated}: ${formatDate(stats.updatedAt, locale)}` : ""}
              </p>
            ) : null}
          </section>
        ) : null}

        {page.audience.length || page.audienceSummary ? (
          <section aria-labelledby="audience-heading" className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-16">
            <div>
              <SectionHeading id="audience-heading" title={t.audience} kicker="Audience" />
              {page.audienceSummary ? <p className="mt-4 text-lg leading-relaxed text-fg-muted">{page.audienceSummary}</p> : null}
            </div>
            {page.audience.length ? (
              <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {page.audience.map((a) => (
                  <div key={a.label} className="rounded-md border border-line bg-surface-1 p-4">
                    <dt className="text-xs font-bold uppercase tracking-[0.12em] text-fg-subtle">{a.label}</dt>
                    <dd className="mt-1.5 font-display text-xl font-black">{a.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </section>
        ) : null}

        {page.capabilities.length ? (
          <section aria-labelledby="capabilities-heading">
            <SectionHeading id="capabilities-heading" title={t.capabilities} kicker={t.capabilitiesKicker} />
            <PillarGrid items={page.capabilities} className="mt-8 lg:grid-cols-4" />
          </section>
        ) : null}

        <section aria-labelledby="platforms-heading">
          <SectionHeading id="platforms-heading" title={t.platforms} kicker={t.platformsKicker} />
          <SocialLinks links={platformLinks} variant="buttons" className="mt-8" newTabLabel={newTab} />
        </section>

        {page.formats.length ? (
          <section aria-labelledby="formats-heading">
            <SectionHeading id="formats-heading" title={t.formats} kicker="Formats" />
            <PillarGrid items={page.formats} numbered className="mt-8 lg:grid-cols-4" />
          </section>
        ) : null}

        {campaigns.length ? (
          <section aria-labelledby="campaigns-heading">
            <SectionHeading id="campaigns-heading" title={t.campaigns} kicker="Campaigns" />
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {campaigns.map((c) => (
                <li key={c.title} className="overflow-hidden rounded-md border border-line bg-surface-1">
                  {c.image ? (
                    <div className="relative aspect-video bg-surface-2">
                      <CmsImage image={c.image} sizes="(min-width: 1024px) 400px, 50vw" />
                    </div>
                  ) : null}
                  <div className="p-5">
                    {c.brand ? <p className="kicker">{c.brand}</p> : null}
                    <h3 className="mt-1 text-lg font-extrabold">{c.title}</h3>
                    {c.description ? <p className="mt-2 text-sm text-fg-muted">{c.description}</p> : null}
                    {c.url ? (
                      <a href={c.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-text hover:underline">
                        {t.seeCampaign} <ExternalIcon className="size-3.5" />
                      </a>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section aria-labelledby="contact-heading" className="grid gap-8 rounded-lg border border-line-strong bg-gradient-to-br from-surface-1 to-brand-deep/50 p-6 sm:p-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-center">
          <div>
            <h2 id="contact-heading" className="text-3xl font-black tracking-tight">
              {t.talk}
            </h2>
            <p className="mt-3 text-fg-muted">
              {t.talkText} {page.showRates && page.ratesNote ? page.ratesNote : t.rates}
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <Link href={contactHref} className="btn btn-primary">
              {t.form}
            </Link>
            <a href={`mailto:${settings.businessEmail}?subject=${encodeURIComponent(t.mailSubject)}`} className="btn btn-secondary">
              <MailIcon className="size-4" /> {settings.businessEmail}
            </a>
            {kit.url ? (
              <a href={kit.url} className="btn btn-ghost" download={kit.fileName ?? true}>
                <DownloadIcon className="size-4" /> {t.downloadKit}
              </a>
            ) : null}
          </div>
        </section>
      </div>
      <JsonLd data={webPageJsonLd({ path, name: t.metaTitle, description: truncate(page.intro), locale })} />
    </>
  );
}
