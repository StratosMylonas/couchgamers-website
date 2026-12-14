import Image from "next/image";
import Link from "next/link";
import { LOGOS } from "@/lib/site";
import { cn } from "@/lib/cn";

interface Props {
  className?: string;
  priority?: boolean;
  href?: string;
  label?: string;
}

export function Logo({ className, priority, href = "/", label = "CouchGamersGR — Αρχική" }: Props) {
  return (
    <Link href={href} className={cn("group inline-flex shrink-0 items-center rounded-xs", className)} aria-label={label}>
      <span className="relative block origin-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] group-focus-visible:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-focus-visible:scale-100">
        {/* Same file as the logo below, so it costs no extra download; only its opacity animates. */}
        <Image
          src={LOGOS.wordmark.src}
          width={LOGOS.wordmark.width}
          height={LOGOS.wordmark.height}
          alt=""
          aria-hidden
          loading={priority ? "eager" : undefined}
          sizes="140px"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-0 drop-shadow-[0_0_4px_rgb(227_16_28/0.6)] transition-opacity duration-700 ease-out group-hover:opacity-100 group-focus-visible:opacity-100"
        />
        <Image
          src={LOGOS.wordmark.src}
          width={LOGOS.wordmark.width}
          height={LOGOS.wordmark.height}
          alt=""
          preload={priority}
          loading={priority ? "eager" : undefined}
          sizes="140px"
          className="relative h-9 w-auto sm:h-10"
        />
      </span>
    </Link>
  );
}
