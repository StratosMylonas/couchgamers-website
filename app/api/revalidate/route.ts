import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { parseBody } from "next-sanity/webhook";

interface WebhookPayload {
  _type?: string;
  slug?: string;
}

/**
 * Sanity GROQ webhook → on-demand revalidation. Configure in sanity.io/manage with
 * projection `{_type, "slug": slug.current}` and the secret in SANITY_REVALIDATE_SECRET.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) return NextResponse.json({ ok: false, message: "SANITY_REVALIDATE_SECRET is not set" }, { status: 501 });

  try {
    const { isValidSignature, body } = await parseBody<WebhookPayload>(req, secret, true);
    if (!isValidSignature) return NextResponse.json({ ok: false, message: "Invalid signature" }, { status: 401 });
    if (!body?._type) return NextResponse.json({ ok: false, message: "Missing _type" }, { status: 400 });

    const tags = ["sanity", body._type, ...(body.slug ? [`${body._type}:${body.slug}`] : [])];
    for (const tag of tags) revalidateTag(tag, { expire: 0 });
    return NextResponse.json({ ok: true, revalidated: tags, now: Date.now() });
  } catch (error) {
    console.error("[revalidate]", error);
    return NextResponse.json({ ok: false, message: "Revalidation failed" }, { status: 500 });
  }
}
