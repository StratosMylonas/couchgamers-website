"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import type { SocialLink } from "@/types/content";
import { CloseIcon, MenuIcon } from "@/components/icons";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { NavLinks } from "./NavLinks";
import { MAIN_NAV } from "@/lib/site";

export function MobileNav({ socials }: { socials: SocialLink[] }) {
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
        aria-label="Άνοιγμα μενού"
      >
        <MenuIcon className="size-6" />
      </button>
      <dialog
        id="mobile-nav"
        ref={dialog}
        aria-label="Μενού πλοήγησης"
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
        className="m-0 ml-auto h-dvh max-h-none w-full max-w-sm bg-bg p-0 text-fg backdrop:bg-black/70 backdrop:backdrop-blur-sm open:flex open:flex-col"
      >
        <div className="flex h-16 items-center justify-between border-b border-line px-4">
          <span className="font-display text-sm font-bold uppercase tracking-widest text-fg-subtle">Μενού</span>
          <button
            type="button"
            onClick={close}
            className="inline-flex size-11 items-center justify-center rounded-sm hover:bg-surface-2"
            aria-label="Κλείσιμο μενού"
          >
            <CloseIcon className="size-6" />
          </button>
        </div>
        <nav aria-label="Κύρια πλοήγηση (κινητό)" className="flex-1 overflow-y-auto px-4 py-6">
          <NavLinks
            items={[{ href: "/", label: "Αρχική" }, ...MAIN_NAV, { href: "/contact", label: "Επικοινωνία" }]}
            onNavigate={close}
            className="space-y-1"
            linkClassName="flex min-h-12 items-center rounded-sm px-3 font-display text-2xl font-extrabold text-fg-muted transition-colors hover:bg-surface-1 hover:text-fg aria-[current=page]:text-fg aria-[current=page]:shadow-[inset_3px_0_0_var(--color-brand)]"
          />
        </nav>
        <div className="border-t border-line px-4 py-5">
          <SocialLinks links={socials} />
          <Link href="/partnerships" onClick={close} className="btn btn-primary mt-4 w-full">
            Συνεργασίες
          </Link>
        </div>
      </dialog>
    </>
  );
}
