import Image from "next/image";
import Link from "next/link";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { DiscordIcon, MailIcon } from "@/components/icons";
import { CookieSettingsButton } from "@/components/analytics/CookieSettingsButton";
import { LanguageSwitch } from "./LanguageSwitch";
import { LOGOS } from "@/lib/site";
import { getSettings } from "@/lib/content";
import { getDictionary, type Locale } from "@/lib/i18n";
import { isAnalyticsConfigured } from "@/lib/analytics";

function FooterColumn({ title, links }: { title: string; links: readonly { href: string; label: string }[] }) {
  return (
    <div>
      <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.14em] text-fg-subtle">{title}</h2>
      <ul className="space-y-2.5">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="text-sm text-fg-muted transition-colors hover:text-fg">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export async function Footer({ locale = "el" }: { locale?: Locale }) {
  const settings = await getSettings(locale);
  const t = getDictionary(locale);
  const year = new Date().getFullYear();

  return (
    <footer className="mt-24 border-t border-line bg-surface-1">
      {settings.discordUrl ? (
        <div className="border-b border-line">
          <div className="container-site flex flex-col items-start justify-between gap-4 py-8 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-md bg-[#5865F2]/15 text-[#8b95ff]">
                <DiscordIcon className="size-6" />
              </span>
              <div>
                <p className="font-display text-lg font-extrabold">{t.footer.discordTitle}</p>
                <p className="text-sm text-fg-muted">{t.footer.discordText}</p>
              </div>
            </div>
            <a href={settings.discordUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
              {t.footer.discordCta}
            </a>
          </div>
        </div>
      ) : null}
      <div className="container-site grid gap-10 py-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <Image src={LOGOS.wordmark.src} width={LOGOS.wordmark.width} height={LOGOS.wordmark.height} alt="CouchGamersGR" className="h-12 w-auto" sizes="160px" />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-fg-muted">{settings.description}</p>
          <a href={`mailto:${settings.contactEmail}`} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-fg hover:text-brand-text">
            <MailIcon className="size-4" />
            {settings.contactEmail}
          </a>
          <SocialLinks links={settings.socials} newTabLabel={t.a11y.newTab} className="-ml-2.5 mt-4" />
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
          {t.footer.columns.map((c) => (
            <FooterColumn key={c.title} title={c.title} links={c.links} />
          ))}
        </div>
      </div>
      <div className="border-t border-line">
        <div className="container-site flex flex-col gap-3 py-5 text-xs text-fg-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} CouchGamersGR. {t.footer.rights}
          </p>
          <div className="flex items-center gap-5">
            {isAnalyticsConfigured ? <CookieSettingsButton label={t.consent.settings} /> : null}
            <LanguageSwitch locale={locale} label={t.language.label} />
          </div>
        </div>
      </div>
    </footer>
  );
}
