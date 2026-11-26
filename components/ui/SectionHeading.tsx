import Link from "next/link";
import { ArrowRightIcon } from "@/components/icons";
import { cn } from "@/lib/cn";

interface Props {
  title: string;
  kicker?: string;
  href?: string;
  linkLabel?: string;
  as?: "h1" | "h2";
  id?: string;
  className?: string;
  description?: string;
}

export function SectionHeading({ title, kicker, href, linkLabel = "Δες όλα", as: Tag = "h2", id, className, description }: Props) {
  return (
    <div className={cn("mb-6 flex items-end justify-between gap-4 border-b border-line pb-3 sm:mb-8", className)}>
      <div className="min-w-0">
        {kicker ? <p className="kicker mb-1.5">{kicker}</p> : null}
        <Tag id={id} className="flex items-center gap-3 text-2xl font-extrabold tracking-tight text-fg sm:text-3xl">
          <span aria-hidden className="h-6 w-1 shrink-0 bg-brand sm:h-7" />
          {title}
        </Tag>
        {description ? <p className="mt-2 max-w-2xl text-fg-muted">{description}</p> : null}
      </div>
      {href ? (
        <Link
          href={href}
          className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-bold text-fg-muted transition-colors hover:text-fg"
        >
          {linkLabel}
          <ArrowRightIcon className="transition-transform group-hover:translate-x-0.5" />
        </Link>
      ) : null}
    </div>
  );
}
