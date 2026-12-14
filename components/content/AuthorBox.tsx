import Image from "next/image";
import Link from "next/link";
import type { Author } from "@/types/content";
import { getDictionary, type Locale } from "@/lib/i18n";

export function AuthorBox({ authors, locale = "el" }: { authors: Author[]; locale?: Locale }) {
  if (!authors.length) return null;
  const t = getDictionary(locale).common;
  return (
    <section aria-label={t.aboutAuthors} className="space-y-4">
      {authors.map((a) => (
        <div key={a.slug} className="flex gap-4 rounded-md border border-line bg-surface-1 p-5">
          {a.image ? (
            <Image src={a.image.src} alt="" width={64} height={64} className="size-16 shrink-0 rounded-full object-cover" />
          ) : null}
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-fg-subtle">{a.role ?? t.author}</p>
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
