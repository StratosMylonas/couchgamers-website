import Image from "next/image";
import Link from "next/link";
import type { Author } from "@/types/content";

export function AuthorBox({ authors }: { authors: Author[] }) {
  if (!authors.length) return null;
  return (
    <section aria-label="Για τους συντάκτες" className="space-y-4">
      {authors.map((a) => (
        <div key={a.slug} className="flex gap-4 rounded-md border border-line bg-surface-1 p-5">
          {a.image ? (
            <Image src={a.image.src} alt="" width={64} height={64} className="size-16 shrink-0 rounded-full object-cover" />
          ) : null}
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-fg-subtle">{a.role ?? "Συντάκτης"}</p>
            <p className="mt-0.5 text-lg font-extrabold">
              <Link href={`/authors/${a.slug}`} className="hover:text-brand-text">
                {a.name}
              </Link>
            </p>
            {a.shortBio ? <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">{a.shortBio}</p> : null}
          </div>
        </div>
      ))}
    </section>
  );
}
