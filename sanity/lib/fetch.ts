import "server-only";
import { draftMode } from "next/headers";
import type { QueryParams } from "next-sanity";
import { client } from "@/sanity/lib/client";

/** Fallback revalidation window when the Sanity webhook is not configured. */
export const REVALIDATE_SECONDS = 300;

const readToken = process.env.SANITY_API_READ_TOKEN;

interface FetchOptions {
  query: string;
  params?: QueryParams;
  tags?: string[];
  /** Skip draft-mode detection (required outside a request, e.g. generateStaticParams). */
  isStatic?: boolean;
}

async function isDraftModeEnabled(): Promise<boolean> {
  try {
    return (await draftMode()).isEnabled;
  } catch {
    // Outside a request (build-time static params, sitemap generation).
    return false;
  }
}

export async function sanityFetch<T>({ query, params = {}, tags = [], isStatic = false }: FetchOptions): Promise<T> {
  const isDraft = !isStatic && readToken ? await isDraftModeEnabled() : false;

  if (isDraft) {
    return client.fetch<T>(query, params, {
      perspective: "drafts",
      token: readToken,
      useCdn: false,
      cache: "no-store",
    });
  }

  return client.fetch<T>(query, params, {
    next: { revalidate: REVALIDATE_SECONDS, tags: ["sanity", ...tags] },
  });
}
