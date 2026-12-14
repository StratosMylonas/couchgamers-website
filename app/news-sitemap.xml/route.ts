import { getAllArticles } from "@/lib/content";
import { SITE_NAME, absoluteUrl } from "@/lib/site";
import { localePath } from "@/lib/i18n/config";

export const revalidate = 900;

const xml = (s: string) => s.replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]!);

/**
 * Google News sitemap (articles from the last 48 hours). Disabled unless
 * ENABLE_NEWS_SITEMAP=true, because it only makes sense once the site publishes
 * timely news regularly and follows Google News content policies.
 */
export async function GET() {
  if (process.env.ENABLE_NEWS_SITEMAP !== "true") return new Response("Not found", { status: 404 });

  const cutoff = Date.now() - 48 * 60 * 60 * 1000;
  const recent = (await getAllArticles()).filter((a) => !a.isSample && new Date(a.publishedAt).getTime() >= cutoff);

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${recent
  .map(
    (a) => `  <url>
    <loc>${absoluteUrl(localePath(a.language, `/articles/${a.slug}`))}</loc>
    <news:news>
      <news:publication><news:name>${xml(SITE_NAME)}</news:name><news:language>${a.language}</news:language></news:publication>
      <news:publication_date>${a.publishedAt}</news:publication_date>
      <news:title>${xml(a.title)}</news:title>
    </news:news>
  </url>`,
  )
  .join("\n")}
</urlset>`;

  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
