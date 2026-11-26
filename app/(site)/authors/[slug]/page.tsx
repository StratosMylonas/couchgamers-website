import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ArticleGrid } from "@/components/articles/ArticleGrid";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { RichText } from "@/components/content/RichText";
import { JsonLd } from "@/components/seo/JsonLd";
import { getArticles, getAuthor, getAuthors } from "@/lib/content";
import { buildMetadata } from "@/lib/seo/metadata";
import { profilePageJsonLd } from "@/lib/seo/jsonld";
import { buildHref, pageParam, type SearchParams } from "@/lib/params";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<SearchParams>;
}

export async function generateStaticParams() {
  return (await getAuthors()).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const author = await getAuthor(slug);
  if (!author) return {};
  return buildMetadata({
    title: `${author.name}${author.role ? ` — ${author.role}` : ""}`,
    description: author.shortBio ?? `Άρθρα και reviews του/της ${author.name} στο CouchGamersGR.`,
    path: `/authors/${slug}`,
    image: author.image,
    type: "profile",
  });
}

export default async function AuthorPage({ params, searchParams }: Props) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const author = await getAuthor(slug);
  if (!author) notFound();
  const page = pageParam(sp);
  const result = await getArticles({ author: slug, page });
  if (page > result.totalPages) notFound();

  return (
    <>
      <header className="border-b border-line">
        <div className="container-site py-8 sm:py-12">
          <Breadcrumbs items={[{ name: "Η ομάδα", href: "/about" }, { name: author.name, href: `/authors/${slug}` }]} className="mb-8" />
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            {author.image ? (
              <div className="relative size-28 shrink-0 overflow-hidden rounded-full border-2 border-brand sm:size-36">
                <Image src={author.image.src} alt={author.image.alt} fill sizes="144px" className="object-cover" />
              </div>
            ) : null}
            <div>
              {author.role ? <p className="kicker">{author.role}</p> : null}
              <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">{author.name}</h1>
              {author.shortBio ? <p className="mt-3 max-w-2xl text-lg text-fg-muted">{author.shortBio}</p> : null}
              {author.socials?.length ? <SocialLinks links={author.socials} className="-ml-2.5 mt-3" /> : null}
            </div>
          </div>
          {author.bio?.length ? <RichText value={author.bio} className="mt-8 max-w-3xl" /> : null}
        </div>
      </header>
      <section aria-labelledby="author-articles" className="container-site py-10 sm:py-14">
        <h2 id="author-articles" className="mb-8 text-2xl font-extrabold">
          Άρθρα από {author.name}
        </h2>
        <ArticleGrid result={result} hrefFor={(p) => buildHref(`/authors/${slug}`, { page: p })} emptyTitle="Δεν υπάρχουν ακόμα άρθρα" />
      </section>
      <JsonLd data={profilePageJsonLd(author)} />
    </>
  );
}
