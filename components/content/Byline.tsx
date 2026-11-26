import Image from "next/image";
import Link from "next/link";
import type { Author } from "@/types/content";
import { formatDate, readingTimeLabel } from "@/lib/format";

interface Props {
  authors: Author[];
  publishedAt: string;
  updatedAt?: string;
  readingTime?: number;
}

export function Byline({ authors, publishedAt, updatedAt, readingTime }: Props) {
  const showUpdated = updatedAt && updatedAt.slice(0, 10) !== publishedAt.slice(0, 10);
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm">
      {authors.length ? (
        <div className="flex items-center gap-3">
          <div className="flex -space-x-2">
            {authors.map((a) =>
              a.image ? (
                <Image
                  key={a.slug}
                  src={a.image.src}
                  alt=""
                  width={40}
                  height={40}
                  className="size-10 rounded-full border-2 border-bg object-cover"
                />
              ) : null,
            )}
          </div>
          <p className="text-fg-muted">
            Από{" "}
            {authors.map((a, i) => (
              <span key={a.slug}>
                {i > 0 ? (i === authors.length - 1 ? " & " : ", ") : null}
                <Link href={`/authors/${a.slug}`} rel="author" className="font-bold text-fg hover:text-brand-text">
                  {a.name}
                </Link>
              </span>
            ))}
          </p>
        </div>
      ) : null}
      <p className="flex flex-wrap items-center gap-x-2 text-fg-subtle">
        <time dateTime={publishedAt}>{formatDate(publishedAt)}</time>
        {showUpdated ? (
          <>
            <span aria-hidden>·</span>
            <span>
              Ενημέρωση: <time dateTime={updatedAt}>{formatDate(updatedAt)}</time>
            </span>
          </>
        ) : null}
        {readingTime ? (
          <>
            <span aria-hidden>·</span>
            <span>{readingTimeLabel(readingTime)}</span>
          </>
        ) : null}
      </p>
    </div>
  );
}
