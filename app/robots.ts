import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

const isProduction = process.env.VERCEL_ENV ? process.env.VERCEL_ENV === "production" : process.env.NODE_ENV === "production";

export default function robots(): MetadataRoute.Robots {
  // Preview deployments must never be indexed.
  if (!isProduction) return { rules: [{ userAgent: "*", disallow: "/" }] };

  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/studio", "/api/"] }],
    sitemap: [`${SITE_URL}/sitemap.xml`, ...(process.env.ENABLE_NEWS_SITEMAP === "true" ? [`${SITE_URL}/news-sitemap.xml`] : [])],
    host: SITE_URL,
  };
}
