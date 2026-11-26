import { defineEnableDraftMode } from "next-sanity/draft-mode";
import { client } from "@/sanity/lib/client";
import { isSanityConfigured } from "@/sanity/env";

const token = process.env.SANITY_API_READ_TOKEN;

/**
 * Called by the Presentation tool in the Studio. next-sanity validates the
 * preview secret against the dataset before enabling draft mode, so the route
 * can't be used to turn on previews without Studio access.
 */
const handler =
  isSanityConfigured && token
    ? defineEnableDraftMode({ client: client.withConfig({ token, useCdn: false }) }).GET
    : async () => new Response("Draft mode is not configured (missing Sanity project or SANITY_API_READ_TOKEN).", { status: 501 });

export const GET = handler;
