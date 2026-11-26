import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { LiveDot } from "@/components/ui/Badges";
import { TwitchIcon } from "@/components/icons";
import { NavLinks } from "./NavLinks";
import { MobileNav } from "./MobileNav";
import { MAIN_NAV } from "@/lib/site";
import { getSettings } from "@/lib/content";
import { getTwitchStatus } from "@/lib/twitch";

export async function Header() {
  const settings = await getSettings();
  const status = await getTwitchStatus(settings.twitchChannel);
  const live = status.state === "live";

  return (
    <>
      <a
        href="#main"
        className="sr-only z-[60] rounded-sm bg-fg px-4 py-2 font-bold text-bg focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Μετάβαση στο περιεχόμενο
      </a>
      {settings.announcement?.text ? (
        <div className="bg-brand-deep text-center text-sm">
          <div className="container-site py-2">
            {settings.announcement.href ? (
              <Link href={settings.announcement.href} className="font-semibold underline-offset-4 hover:underline">
                {settings.announcement.text}
              </Link>
            ) : (
              <span className="font-semibold">{settings.announcement.text}</span>
            )}
          </div>
        </div>
      ) : null}
      <header className="sticky top-0 z-50 border-b border-line bg-bg/90 backdrop-blur-md supports-[backdrop-filter]:bg-bg/75">
        <div className="container-site flex h-16 items-center gap-6">
          <Logo priority />
          <nav aria-label="Κύρια πλοήγηση" className="hidden flex-1 lg:block">
            <NavLinks
              items={MAIN_NAV}
              className="flex items-center gap-1"
              linkClassName="relative inline-flex h-16 items-center px-3 text-[0.9375rem] font-semibold text-fg-muted transition-colors hover:text-fg after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:origin-left after:scale-x-0 after:bg-brand after:transition-transform"
            />
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Link
              href="/live"
              className={
                live
                  ? "inline-flex h-9 items-center gap-2 rounded-sm bg-brand px-3 text-sm font-bold text-white transition-colors hover:bg-brand-strong"
                  : "inline-flex h-9 items-center gap-2 rounded-sm border border-line-strong px-3 text-sm font-semibold text-fg-muted transition-colors hover:border-chrome hover:text-fg"
              }
              aria-label={live ? `Live τώρα στο Twitch: ${status.title ?? ""}` : "Livestreams στο Twitch"}
            >
              {live ? <LiveDot className="[&>span]:bg-white" /> : <TwitchIcon className="size-4" />}
              <span>{live ? "LIVE" : "Twitch"}</span>
            </Link>
            <Link href="/contact" className="btn btn-primary btn-sm hidden sm:inline-flex">
              Επικοινωνία
            </Link>
            <MobileNav socials={settings.socials} />
          </div>
        </div>
      </header>
    </>
  );
}
