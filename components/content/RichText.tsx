import Link from "next/link";
import { PortableText, type PortableTextComponents } from "@portabletext/react";
import type { ImageData, RichText as RichTextValue } from "@/types/content";
import { CmsImage } from "@/components/ui/CmsImage";
import { ClickToLoadEmbed } from "@/components/video/ClickToLoadEmbed";
import { getEmbed } from "@/lib/embeds";
import { slugify } from "@/lib/slugify";
import { cn } from "@/lib/cn";
import { LOCALES, localePath, type Locale } from "@/lib/i18n/config";

function textOf(children: unknown): string {
  if (typeof children === "string") return children;
  if (Array.isArray(children)) return children.map(textOf).join("");
  if (children && typeof children === "object" && "props" in children) {
    return textOf((children as { props: { children?: unknown } }).props.children);
  }
  return "";
}

function Figure({ image, wide }: { image: ImageData; wide?: boolean }) {
  return (
    <figure className={cn(wide && "prose-wide")}>
      <div className="overflow-hidden rounded-md bg-surface-2">
        <CmsImage image={image} fill={false} sizes="(min-width: 768px) 704px, 100vw" className="h-auto w-full" />
      </div>
      {image.caption || image.credit ? (
        <figcaption>
          {image.caption}
          {image.caption && image.credit ? " · " : ""}
          {image.credit ? <span className="italic">{image.credit}</span> : null}
        </figcaption>
      ) : null}
    </figure>
  );
}

const isImage = (v: unknown): v is ImageData => Boolean(v && typeof v === "object" && "src" in v && "width" in v);

const buildComponents = (locale: Locale): PortableTextComponents => ({
  block: {
    h2: ({ children }) => <h2 id={slugify(textOf(children), 60)}>{children}</h2>,
    h3: ({ children }) => <h3 id={slugify(textOf(children), 60)}>{children}</h3>,
    h4: ({ children }) => <h4>{children}</h4>,
    blockquote: ({ children }) => <blockquote>{children}</blockquote>,
  },
  marks: {
    link: ({ value, children }) => {
      const href: string = value?.href ?? "#";
      const external = /^https?:\/\//.test(href) && !href.includes("couchgamers.gr");
      return external ? (
        <a href={href} target="_blank" rel="noopener noreferrer">
          {children}
        </a>
      ) : (
        <Link href={href.replace(/^https?:\/\/(www\.)?couchgamers\.gr/, "") || "/"}>{children}</Link>
      );
    },
    internalLink: ({ value, children }) => {
      if (!value?.slug) return <>{children}</>;
      const base = value.refType === "review" ? "/reviews" : "/articles";
      return <Link href={localePath(value.language === "en" ? "en" : "el", `${base}/${value.slug}`)}>{children}</Link>;
    },
  },
  types: {
    accessibleImage: ({ value }) => (isImage(value) ? <Figure image={value} /> : null),
    videoEmbed: ({ value }) => {
      const embed = value?.url ? getEmbed(value.url) : null;
      if (!embed) {
        return value?.url ? (
          <p>
            <a href={value.url} target="_blank" rel="noopener noreferrer">
              {value.caption || (locale === "en" ? "Watch the video" : "Δες το video")}
            </a>
          </p>
        ) : null;
      }
      return (
        <figure className="prose-wide">
          <ClickToLoadEmbed embed={embed} title={value.caption || "Video"} url={value.url} locale={locale} />
          {value.caption ? <figcaption>{value.caption}</figcaption> : null}
        </figure>
      );
    },
    callout: ({ value }) => (
      <aside
        className={cn(
          "rounded-md border-l-4 bg-surface-1 px-5 py-4 font-sans text-base",
          value?.tone === "spoiler" ? "border-warning" : value?.tone === "note" ? "border-chrome" : "border-brand",
        )}
      >
        {value?.title ? <p className="mb-1 font-display font-bold text-fg">{value.title}</p> : null}
        <p className="leading-relaxed text-fg-muted">{value?.text}</p>
      </aside>
    ),
    pullQuote: ({ value }) => (
      <figure className="prose-wide border-y border-line py-6 text-center">
        <blockquote className="!border-0 !p-0 font-display text-2xl font-extrabold not-italic leading-snug !text-fg sm:text-3xl">
          <span className="text-brand" aria-hidden>
            «
          </span>
          {value?.quote}
          <span className="text-brand" aria-hidden>
            »
          </span>
        </blockquote>
        {value?.attribution ? <figcaption className="mt-3">— {value.attribution}</figcaption> : null}
      </figure>
    ),
    gallery: ({ value }) => {
      const images = (value?.images ?? []).filter(isImage) as ImageData[];
      if (!images.length) return null;
      return (
        <div className="prose-wide grid grid-cols-2 gap-3">
          {images.map((image, i) => (
            <figure key={i} className="!m-0">
              <div className="relative aspect-video overflow-hidden rounded-md bg-surface-2">
                <CmsImage image={image} sizes="(min-width: 768px) 352px, 50vw" />
              </div>
              {image.caption ? <figcaption>{image.caption}</figcaption> : null}
            </figure>
          ))}
        </div>
      );
    },
  },
});

const COMPONENTS = Object.fromEntries(LOCALES.map((l) => [l, buildComponents(l)])) as Record<Locale, PortableTextComponents>;

export function RichText({ value, className, locale = "el" }: { value: RichTextValue; className?: string; locale?: Locale }) {
  return (
    <div className={cn("prose-cg", className)}>
      <PortableText value={value} components={COMPONENTS[locale]} />
    </div>
  );
}

/** Table of contents from H2 headings (only rendered for longer articles). */
export function tableOfContents(value: RichTextValue): { id: string; text: string }[] {
  return value
    .filter((b) => b._type === "block" && b.style === "h2" && Array.isArray(b.children))
    .map((b) => {
      const text = (b.children as { text?: string }[]).map((c) => c.text ?? "").join("");
      return { id: slugify(text, 60), text };
    })
    .filter((h) => h.text);
}
