"use client";

import { usePathname } from "next/navigation";
import { LOCALES, LOCALE_META, switchPath, type Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/cn";

interface Props {
  locale: Locale;
  label: string;
  className?: string;
}

/**
 * ΕΛ / EN switch. Leads to the same page in the other language when it exists, otherwise to
 * that language's home page. Plain links: each language has its own root layout, so switching
 * is a full page load anyway.
 */
export function LanguageSwitch({ locale, label, className }: Props) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className={className}>
      <ul className="flex items-center rounded-sm border border-line-strong p-0.5 text-xs font-bold">
        {LOCALES.map((l) => {
          const current = l === locale;
          return (
            <li key={l}>
              <a
                href={current ? pathname : switchPath(pathname, l)}
                hrefLang={LOCALE_META[l].htmlLang}
                lang={LOCALE_META[l].htmlLang}
                aria-current={current ? "true" : undefined}
                title={LOCALE_META[l].label}
                className={cn(
                  "inline-flex h-7 min-w-8 items-center justify-center rounded-xs px-1.5 tracking-wide transition-colors",
                  current ? "bg-surface-3 text-fg" : "text-fg-subtle hover:text-fg",
                )}
              >
                <span aria-hidden>{LOCALE_META[l].short}</span>
                <span className="sr-only">{LOCALE_META[l].label}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
