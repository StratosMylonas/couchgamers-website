import { Breadcrumbs, type Crumb } from "./Breadcrumbs";
import { cn } from "@/lib/cn";
import type { Locale } from "@/lib/i18n/config";

interface Props {
  title: string;
  kicker?: string;
  description?: string;
  breadcrumbs?: Crumb[];
  children?: React.ReactNode;
  className?: string;
  locale?: Locale;
}

export function PageHeader({ title, kicker, description, breadcrumbs, children, className, locale }: Props) {
  return (
    <header className={cn("border-b border-line", className)}>
      <div className="container-site py-8 sm:py-12">
        {breadcrumbs ? <Breadcrumbs items={breadcrumbs} locale={locale} className="mb-6" /> : null}
        {kicker ? <p className="kicker mb-3">{kicker}</p> : null}
        <h1 className="text-4xl font-black tracking-tight sm:text-5xl">{title}</h1>
        {description ? <p className="mt-4 max-w-2xl text-lg leading-relaxed text-fg-muted">{description}</p> : null}
        {children ? <div className="mt-8">{children}</div> : null}
      </div>
    </header>
  );
}
