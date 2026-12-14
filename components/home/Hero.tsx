import Image from "next/image";
import Link from "next/link";
import type { HomePage, SocialLink } from "@/types/content";
import { CmsImage } from "@/components/ui/CmsImage";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { ArrowRightIcon } from "@/components/icons";
import { LOGOS } from "@/lib/site";
import type { Locale } from "@/lib/i18n/config";

const COPY = {
  el: { follow: "Ακολούθησέ μας", logoAlt: "Εικονογράφηση του Στράτου και της Καρμελίνας, το logo των CouchGamers", newTab: "(ανοίγει σε νέα καρτέλα)" },
  en: { follow: "Follow us", logoAlt: "Illustration of Stratos and Karmelina, the CouchGamers logo", newTab: "(opens in a new tab)" },
} satisfies Record<Locale, { follow: string; logoAlt: string; newTab: string }>;

export function Hero({ home, socials, locale = "el" }: { home: HomePage; socials: SocialLink[]; locale?: Locale }) {
  const t = COPY[locale];
  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden border-b border-line">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_80%_40%,rgb(227_16_28/0.18),transparent_70%),radial-gradient(40%_50%_at_95%_90%,rgb(249_77_200/0.08),transparent_70%)]"
      />
      <div className="container-site grid items-center gap-8 py-10 sm:py-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-12 lg:py-16">
        <div className="max-w-2xl">
          <p className="kicker">{home.heroKicker}</p>
          <h1 id="hero-title" className="mt-4 text-[2.1rem] font-black leading-[1.05] tracking-[-0.025em] text-fg sm:text-5xl xl:text-[3.6rem]">
            {home.heroTitle}
          </h1>
          {home.heroText ? <p className="mt-5 max-w-xl text-lg leading-relaxed text-fg-muted">{home.heroText}</p> : null}
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={home.primaryCta.href} className="btn btn-primary">
              {home.primaryCta.label}
              <ArrowRightIcon />
            </Link>
            <Link href={home.secondaryCta.href} className="btn btn-secondary">
              {home.secondaryCta.label}
            </Link>
          </div>
          <div className="mt-8 flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
            <span className="whitespace-nowrap text-xs font-bold uppercase tracking-[0.14em] text-fg-subtle">{t.follow}</span>
            <span aria-hidden className="hidden h-px w-6 bg-line-strong sm:block" />
            <SocialLinks links={socials} newTabLabel={t.newTab} className="-ml-2.5 sm:ml-0" />
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-[22rem] sm:max-w-md lg:max-w-none">
          {home.heroImage ? (
            <div className="relative aspect-[4/3] overflow-hidden rounded-md">
              <CmsImage image={home.heroImage} sizes="(min-width: 1024px) 560px, 90vw" priority />
            </div>
          ) : (
            <div className="group relative isolate mx-auto w-full max-w-[32rem]">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-[18%] -z-10 rounded-full bg-brand/15 opacity-0 blur-3xl transition-opacity duration-1000 ease-out group-hover:opacity-100"
              />
              <div className="relative origin-center transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100">
                {/* Same file as the logo below, so it costs no extra download; only its opacity animates. */}
                <Image
                  src={LOGOS.duo.src}
                  width={LOGOS.duo.width}
                  height={LOGOS.duo.height}
                  alt=""
                  aria-hidden
                  loading="eager"
                  sizes="(min-width: 1024px) 520px, (min-width: 640px) 448px, 352px"
                  className="pointer-events-none absolute inset-0 h-full w-full opacity-0 drop-shadow-[0_0_10px_rgb(227_16_28/0.5)] transition-opacity duration-1000 ease-out group-hover:opacity-100"
                />
                <Image
                  src={LOGOS.duo.src}
                  width={LOGOS.duo.width}
                  height={LOGOS.duo.height}
                  alt={t.logoAlt}
                  preload
                  loading="eager"
                  sizes="(min-width: 1024px) 520px, (min-width: 640px) 448px, 352px"
                  className="relative h-auto w-full drop-shadow-[0_30px_60px_rgba(0,0,0,0.6)]"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
