"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import type { SocialLink } from "@/types/content";
import type { Locale } from "@/lib/i18n/config";
import { CloseIcon, MenuIcon } from "@/components/icons";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { NavLinks } from "./NavLinks";
import { LanguageSwitch } from "./LanguageSwitch";

interface NavLink {
  href: string;
  label: string;
}

interface Props {
  locale: Locale;
  socials: SocialLink[];
  items: NavLink[];
  cta: NavLink;
  t: {
    openMenu: string;
    closeMenu: string;
    menuDialog: string;
    menu: string;
    mobileLabel: string;
    languageLabel: string;
    newTab: string;
  };
}

export function MobileNav({ locale, socials, items, cta, t }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    dialog.current?.close();
  }, [pathname]);

  const open = () => dialog.current?.showModal();
  const close = () => dialog.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={open}
        className="inline-flex size-11 items-center justify-center rounded-sm text-fg hover:bg-surface-2 lg:hidden"
        aria-haspopup="dialog"
        aria-controls="mobile-nav"
        aria-label={t.openMenu}
      >
        <MenuIcon className="size-6" />
      </button>
      <dialog
        id="mobile-nav"
        ref={dialog}
        aria-label={t.menuDialog}
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
        className="m-0 ml-auto h-dvh max-h-none w-full max-w-sm bg-bg p-0 text-fg backdrop:bg-black/70 backdrop:backdrop-blur-sm open:flex open:flex-col"
      >
        <div className="flex h-16 items-center justify-between border-b border-line px-4">
          <span className="font-display text-sm font-bold uppercase tracking-widest text-fg-subtle">{t.menu}</span>
          <div className="flex items-center gap-2">
            <LanguageSwitch locale={locale} label={t.languageLabel} />
            <button
              type="button"
              onClick={close}
              className="inline-flex size-11 items-center justify-center rounded-sm hover:bg-surface-2"
              aria-label={t.closeMenu}
            >
              <CloseIcon className="size-6" />
            </button>
          </div>
        </div>
        <nav aria-label={t.mobileLabel} className="flex-1 overflow-y-auto px-4 py-6">
          <NavLinks
            items={items}
            onNavigate={close}
            className="space-y-1"
            linkClassName="flex min-h-12 items-center rounded-sm px-3 font-display text-2xl font-extrabold text-fg-muted transition-colors hover:bg-surface-1 hover:text-fg aria-[current=page]:text-fg aria-[current=page]:shadow-[inset_3px_0_0_var(--color-brand)]"
          />
        </nav>
        <div className="border-t border-line px-4 py-5">
          <SocialLinks links={socials} newTabLabel={t.newTab} />
          <Link href={cta.href} onClick={close} className="btn btn-primary mt-4 w-full">
            {cta.label}
          </Link>
        </div>
      </dialog>
    </>
  );
}
