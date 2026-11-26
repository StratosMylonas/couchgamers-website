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

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPartnershipsPage();
  return buildMetadata({
    title: "Συνεργασίες & media kit",
    description: `Συνεργασίες με τους CouchGamers: ${page.intro}`,
    path: "/partnerships",
    image: page.heroImage,
  });
}

export default async function PartnershipsPage() {
  const [page, stats, kit, settings] = await Promise.all([getPartnershipsPage(), getPartnershipStats(), getMediaKit(), getSettings()]);
  const platformLinks = settings.socials.filter((s) => s.platform !== "email" && s.platform !== "discord");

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
          <Breadcrumbs items={[{ name: "Συνεργασίες", href: "/partnerships" }]} className="mb-8" />
          <p className="kicker mb-3">Για brands, publishers & agencies</p>
          <h1 className="max-w-3xl text-balance text-4xl font-black leading-[1.08] tracking-tight sm:text-6xl">{page.title}</h1>
          <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-fg-muted">{page.intro}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/contact?topic=partnership" className="btn btn-primary">
              Ζήτα πρόταση συνεργασίας
            </Link>
            {kit.url ? (
              <a href={kit.url} className="btn btn-secondary" download={kit.fileName ?? true}>
                <DownloadIcon className="size-4" /> Media kit (PDF{kit.sizeBytes ? `, ${formatBytes(kit.sizeBytes)}` : ""})
              </a>
            ) : null}
          </div>
        </div>
      </header>

      <div className="container-site space-y-20 py-14 sm:py-20">
        {stats ? (
          <section aria-labelledby="stats-heading">
            <SectionHeading id="stats-heading" title="Τα νούμερα" kicker="Reach" />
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
                Πηγή: {stats.source ?? "CouchGamersGR"}
                {stats.updatedAt ? ` · Τελευταία ενημέρωση: ${formatDate(stats.updatedAt)}` : ""}
              </p>
            ) : null}
          </section>
        ) : null}

        {page.audience.length || page.audienceSummary ? (
          <section aria-labelledby="audience-heading" className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-16">
            <div>
              <SectionHeading id="audience-heading" title="Το κοινό μας" kicker="Audience" />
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
            <SectionHeading id="capabilities-heading" title="Τι κάνουμε καλά" kicker="Δυνατότητες" />
            <PillarGrid items={page.capabilities} className="mt-8 lg:grid-cols-4" />
          </section>
        ) : null}

        <section aria-labelledby="platforms-heading">
          <SectionHeading id="platforms-heading" title="Πού θα εμφανιστεί η καμπάνια σας" kicker="Πλατφόρμες" />
          <SocialLinks links={platformLinks} variant="buttons" className="mt-8" />
        </section>

        {page.formats.length ? (
          <section aria-labelledby="formats-heading">
            <SectionHeading id="formats-heading" title="Μορφές συνεργασίας" kicker="Formats" />
            <PillarGrid items={page.formats} numbered className="mt-8 lg:grid-cols-4" />
          </section>
        ) : null}

        {page.campaigns.length ? (
          <section aria-labelledby="campaigns-heading">
            <SectionHeading id="campaigns-heading" title="Προηγούμενες συνεργασίες" kicker="Campaigns" />
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {page.campaigns.map((c) => (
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
                        Δες την καμπάνια <ExternalIcon className="size-3.5" />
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
              Πάμε να το συζητήσουμε;
            </h2>
            <p className="mt-3 text-fg-muted">
              Πείτε μας για το προϊόν, το χρονοδιάγραμμα και τους στόχους σας και θα σας στείλουμε πρόταση προσαρμοσμένη στην
              καμπάνια.{" "}
              {page.showRates && page.ratesNote ? page.ratesNote : "Οι τιμές διαμορφώνονται ανά project και δίνονται κατόπιν επικοινωνίας."}
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <Link href="/contact?topic=partnership" className="btn btn-primary">
              Φόρμα συνεργασίας
            </Link>
            <a href={`mailto:${settings.businessEmail}?subject=${encodeURIComponent("Πρόταση συνεργασίας")}`} className="btn btn-secondary">
              <MailIcon className="size-4" /> {settings.businessEmail}
            </a>
            {kit.url ? (
              <a href={kit.url} className="btn btn-ghost" download={kit.fileName ?? true}>
                <DownloadIcon className="size-4" /> Κατέβασε το media kit
              </a>
            ) : null}
          </div>
        </section>
      </div>
      <JsonLd data={webPageJsonLd({ path: "/partnerships", name: "Συνεργασίες & media kit", description: truncate(page.intro) })} />
    </>
  );
}
