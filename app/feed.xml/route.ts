import { getAllArticles, getAllReviews, getSettings } from "@/lib/content";
import { SITE_NAME, SITE_URL, absoluteUrl } from "@/lib/site";
import { localePath } from "@/lib/i18n/config";

export const revalidate = 900;

const xml = (s: string) => s.replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]!);

export async function GET() {
  const [articles, reviews, settings] = await Promise.all([getAllArticles(), getAllReviews(), getSettings()]);
  const items = [
    ...articles.map((a) => ({
      title: a.title,
      url: absoluteUrl(localePath(a.language, `/articles/${a.slug}`)),
      description: a.excerpt,
      date: a.publishedAt,
      category: a.category?.title,
      authors: a.authors.map((x) => x.name),
    })),
    ...reviews.map((r) => ({
      title: r.headline,
      url: absoluteUrl(localePath(r.language, `/reviews/${r.slug}`)),
      description: r.summary,
      date: r.publishedAt,
      category: "Reviews",
      authors: r.authors.map((x) => x.name),
    })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 30);

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${xml(SITE_NAME)}</title>
    <link>${SITE_URL}</link>
    <description>${xml(settings.description)}</description>
    <language>el</language>
    <atom:link href="${absoluteUrl("/feed.xml")}" rel="self" type="application/rss+xml" />
    ${items[0] ? `<lastBuildDate>${new Date(items[0].date).toUTCString()}</lastBuildDate>` : ""}
${items
  .map(
    (i) => `    <item>
      <title>${xml(i.title)}</title>
      <link>${i.url}</link>
      <guid isPermaLink="true">${i.url}</guid>
      <description>${xml(i.description)}</description>
      <pubDate>${new Date(i.date).toUTCString()}</pubDate>
      ${i.category ? `<category>${xml(i.category)}</category>` : ""}
      ${i.authors.map((a) => `<dc:creator>${xml(a)}</dc:creator>`).join("")}
    </item>`,
  )
  .join("\n")}
  </channel>
</rss>`;

  return new Response(body, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
