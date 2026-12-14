import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CmsImage } from "@/components/ui/CmsImage";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { PillarGrid } from "@/components/ui/PillarGrid";
import { RichText } from "@/components/content/RichText";
import { ArrowRightIcon } from "@/components/icons";
import { JsonLd } from "@/components/seo/JsonLd";
import { getAboutPage, getSettings } from "@/lib/content";
import { buildMetadata, truncate } from "@/lib/seo/metadata";
import { personJsonLd, webPageJsonLd } from "@/lib/seo/jsonld";
import { LOGOS } from "@/lib/site";
import { getDictionary, localePath, type Locale } from "@/lib/i18n";

const COPY = {
  el: {
    metaTitle: "Η ομάδα — Στράτος & Καρμελίνα",
    crumb: "Η ομάδα",
    logoAlt: "Οι CouchGamers",
    creators: "Οι δημιουργοί",
    creatorsKicker: "Ποιοι είμαστε",
    profile: "Άρθρα & προφίλ",
    story: "Η ιστορία μας",
    philosophy: "Πώς δουλεύουμε",
    philosophyKicker: "Φιλοσοφία",
    content: "Τι θα βρεις στα κανάλια μας",
    contentKicker: "Περιεχόμενο",
    milestonesKicker: "Στιγμές",
    gallery: "Στιγμιότυπα",
    join: "Γίνε μέλος της παρέας",
    joinText: "Βρες μας σε όποια πλατφόρμα προτιμάς — ή γράψε μας για συνεργασία.",
    partnerships: "Συνεργασίες",
    contact: "Επικοινωνία",
  },
  en: {
    metaTitle: "The team — Stratos & Karmelina",
    crumb: "The team",
    logoAlt: "CouchGamers",
    creators: "The creators",
    creatorsKicker: "Who we are",
    profile: "Articles & profile",
    story: "Our story",
    philosophy: "How we work",
    philosophyKicker: "Philosophy",
    content: "What you’ll find on our channels",
    contentKicker: "Content",
    milestonesKicker: "Moments",
    gallery: "Snapshots",
    join: "Join the crew",
    joinText: "Find us on whichever platform you prefer — or get in touch about working together.",
    partnerships: "Partnerships",
    contact: "Contact",
  },
} satisfies Record<Locale, Record<string, string>>;

export async function aboutMetadata(locale: Locale): Promise<Metadata> {
  const about = await getAboutPage(locale);
  return buildMetadata({ title: COPY[locale].metaTitle, description: about.intro, path: localePath(locale, "/about"), image: about.heroImage });
}

export async function AboutView({ locale }: { locale: Locale }) {
  const [about, settings] = await Promise.all([getAboutPage(locale), getSettings(locale)]);
  const t = COPY[locale];
  const newTab = getDictionary(locale).a11y.newTab;
  const path = localePath(locale, "/about");

  return (
    <>
      <header className="relative isolate overflow-hidden border-b border-line">
        <div className="container-site grid items-center gap-10 py-8 sm:py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
          <div>
            <Breadcrumbs items={[{ name: t.crumb, href: path }]} className="mb-8" locale={locale} />
            <p className="kicker mb-3">Greek Digital Entertainment Duo</p>
            <h1 className="text-balance text-4xl font-black leading-[1.08] tracking-tight sm:text-6xl">{about.title}</h1>
            <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-fg-muted">{about.intro}</p>
            <SocialLinks links={settings.socials} className="-ml-2.5 mt-6" newTabLabel={newTab} />
          </div>
          <div className="relative aspect-[16/10] overflow-hidden rounded-lg bg-surface-2 lg:aspect-[4/3]">
            {about.heroImage ? (
              <CmsImage image={about.heroImage} sizes="(min-width: 1024px) 50vw, 100vw" priority />
            ) : (
              <Image src={LOGOS.duo.src} alt={t.logoAlt} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-contain p-8" preload loading="eager" />
            )}
          </div>
        </div>
      </header>

      <div className="container-site space-y-20 py-14 sm:py-20">
        {about.creators.length ? (
          <section aria-labelledby="creators-heading">
            <SectionHeading id="creators-heading" title={t.creators} kicker={t.creatorsKicker} />
            <ul className="mt-8 grid gap-6 md:grid-cols-2">
              {about.creators.map((c) => (
                <li key={c.slug}>
                  <article className="group relative grid h-full grid-cols-[7rem_1fr] gap-5 rounded-md border border-line bg-surface-1 p-5 sm:grid-cols-[10rem_1fr] sm:p-6">
                    <div className="relative aspect-square overflow-hidden rounded-md bg-surface-2">
                      {c.image ? <CmsImage image={c.image} sizes="160px" /> : null}
                    </div>
                    <div className="flex min-w-0 flex-col">
                      {c.role ? <p className="kicker">{c.role}</p> : null}
                      <h3 className="mt-1 text-2xl font-black">
                        <Link href={`/authors/${c.slug}`} className="after:absolute after:inset-0 after:content-['']">
                          {c.name}
                        </Link>
                      </h3>
                      {c.shortBio ? <p className="mt-2 text-[0.9375rem] leading-relaxed text-fg-muted">{c.shortBio}</p> : null}
                      <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-brand-text">
                        {t.profile} <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {about.story?.length ? (
          <section aria-labelledby="story-heading" className="grid gap-8 lg:grid-cols-[16rem_minmax(0,44rem)] lg:gap-16">
            <h2 id="story-heading" className="text-3xl font-black tracking-tight">
              {t.story}
            </h2>
            <RichText value={about.story} locale={locale} />
          </section>
        ) : null}

        {about.philosophy.length ? (
          <section aria-labelledby="philosophy-heading">
            <SectionHeading id="philosophy-heading" title={t.philosophy} kicker={t.philosophyKicker} />
            <PillarGrid items={about.philosophy} numbered className="mt-8" />
          </section>
        ) : null}

        {about.contentCategories.length ? (
          <section aria-labelledby="content-heading">
            <SectionHeading id="content-heading" title={t.content} kicker={t.contentKicker} />
            <PillarGrid items={about.contentCategories} className="mt-8" />
          </section>
        ) : null}

        {about.achievements.length ? (
          <section aria-labelledby="milestones-heading">
            <SectionHeading id="milestones-heading" title="Milestones" kicker={t.milestonesKicker} />
            <ol className="mt-8 space-y-4 border-l border-line-strong pl-6">
              {about.achievements.map((a) => (
                <li key={a.title} className="relative">
                  <span className="absolute -left-[1.85rem] top-1.5 size-3 rounded-full border-2 border-bg bg-brand" aria-hidden />
                  {a.year ? <p className="text-sm font-bold text-brand-text">{a.year}</p> : null}
                  <h3 className="font-extrabold">{a.title}</h3>
                  {a.description ? <p className="mt-1 text-fg-muted">{a.description}</p> : null}
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        {about.gallery.length ? (
          <section aria-labelledby="gallery-heading">
            <SectionHeading id="gallery-heading" title={t.gallery} kicker="Gallery" />
            <ul className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-3">
              {about.gallery.map((img, i) => (
                <li key={img.src} className={i === 0 ? "col-span-2 lg:col-span-1" : undefined}>
                  <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-surface-2">
                    <CmsImage image={img} sizes="(min-width: 1024px) 400px, 50vw" />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section className="grid gap-8 rounded-lg border border-line bg-gradient-to-br from-surface-1 to-brand-deep/40 p-6 sm:p-10 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="text-3xl font-black tracking-tight">{t.join}</h2>
            <p className="mt-3 text-fg-muted">{t.joinText}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={localePath(locale, "/partnerships")} className="btn btn-primary">
                {t.partnerships}
              </Link>
              <Link href={localePath(locale, "/contact")} className="btn btn-secondary">
                {t.contact}
              </Link>
            </div>
          </div>
          <SocialLinks links={settings.socials} variant="buttons" newTabLabel={newTab} />
        </section>
      </div>

      <JsonLd
        data={[
          webPageJsonLd({ path, name: about.title, description: truncate(about.intro), type: "AboutPage", locale }),
          ...about.creators.map((c) => ({ "@context": "https://schema.org", ...personJsonLd(c) })),
        ]}
      />
    </>
  );
}
