import Link from "next/link";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { cn } from "@/lib/cn";
import { localePath, type Locale } from "@/lib/i18n/config";

export interface Crumb {
  name: string;
  href: string;
}

/** Visible breadcrumbs + matching BreadcrumbList structured data. */
export function Breadcrumbs({ items, className, locale = "el" }: { items: Crumb[]; className?: string; locale?: Locale }) {
  const all = [{ name: locale === "en" ? "Home" : "Αρχική", href: localePath(locale, "/") }, ...items];
  return (
    <>
      <nav aria-label="Breadcrumb" className={cn("text-sm", className)}>
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-fg-subtle">
          {all.map((item, i) => {
            const last = i === all.length - 1;
            return (
              <li key={item.href} className="flex min-w-0 items-center gap-2">
                {last ? (
                  <span aria-current="page" className="truncate text-fg-muted">
                    {item.name}
                  </span>
                ) : (
                  <>
                    <Link href={item.href} className="transition-colors hover:text-fg">
                      {item.name}
                    </Link>
                    <span aria-hidden className="text-line-strong">
                      /
                    </span>
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      <JsonLd data={breadcrumbJsonLd(all)} />
    </>
  );
}
