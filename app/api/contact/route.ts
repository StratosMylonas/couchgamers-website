import { NextResponse, type NextRequest } from "next/server";
import { looksLikeSpam, normalizeContactPayload, validateContact, type ContactResponse } from "@/lib/contact";
import { isEmailConfigured, sendContactEmail, verifyTurnstile } from "@/lib/email";
import { createRateLimiter } from "@/lib/rate-limit";
import { DEFAULT_EMAIL } from "@/lib/site";
import { localePath, type Locale } from "@/lib/i18n/config";

const limiter = createRateLimiter({ limit: 5, windowMs: 10 * 60 * 1000 });
const MAX_BODY_BYTES = 20_000;

const MESSAGES = {
  el: {
    origin: "Μη έγκυρη προέλευση αιτήματος.",
    tooLarge: "Το μήνυμα είναι πολύ μεγάλο.",
    rateLimited: "Πολλά μηνύματα σε λίγο χρόνο. Δοκίμασε ξανά σε λίγα λεπτά.",
    unreadable: "Δεν μπορέσαμε να διαβάσουμε τη φόρμα.",
    spam: "Η αποστολή απορρίφθηκε. Αν είσαι άνθρωπος, περίμενε λίγα δευτερόλεπτα και ξαναδοκίμασε.",
    invalid: "Έλεγξε τα πεδία της φόρμας.",
    turnstile: "Η επαλήθευση κατά των bots απέτυχε. Ανανέωσε τη σελίδα και δοκίμασε ξανά.",
    unavailable: `Η φόρμα δεν είναι διαθέσιμη αυτή τη στιγμή. Στείλε μας απευθείας στο ${DEFAULT_EMAIL}.`,
    failed: `Κάτι πήγε στραβά στην αποστολή. Δοκίμασε ξανά ή γράψε μας στο ${DEFAULT_EMAIL}.`,
    sent: "Το μήνυμά σου στάλθηκε! Θα σου απαντήσουμε το συντομότερο.",
  },
  en: {
    origin: "Invalid request origin.",
    tooLarge: "The message is too large.",
    rateLimited: "Too many messages in a short time. Please try again in a few minutes.",
    unreadable: "We couldn’t read the form.",
    spam: "The submission was rejected. If you’re human, wait a few seconds and try again.",
    invalid: "Please check the form fields.",
    turnstile: "The bot check failed. Refresh the page and try again.",
    unavailable: `The form isn’t available right now. Email us directly at ${DEFAULT_EMAIL}.`,
    failed: `Something went wrong while sending. Try again or email us at ${DEFAULT_EMAIL}.`,
    sent: "Your message has been sent! We’ll get back to you as soon as we can.",
  },
} satisfies Record<Locale, Record<string, string>>;

function clientIp(req: NextRequest): string {
  return req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

export async function POST(req: NextRequest) {
  const contentType = req.headers.get("content-type") ?? "";
  const isForm = contentType.includes("application/x-www-form-urlencoded") || contentType.includes("multipart/form-data");
  const locale: Locale = req.nextUrl.searchParams.get("locale") === "en" ? "en" : "el";
  const m = MESSAGES[locale];

  /** No-JS submissions get a redirect back to the page; fetch submissions get JSON. */
  const respond = (body: ContactResponse, status: number) => {
    if (isForm) {
      const url = new URL(localePath(locale, "/contact"), req.nextUrl.origin);
      url.searchParams.set("status", body.ok ? "sent" : status === 429 ? "rate-limited" : status === 503 ? "unavailable" : "error");
      return NextResponse.redirect(url, 303);
    }
    return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
  };

  const origin = req.headers.get("origin");
  if (origin && origin !== req.nextUrl.origin) {
    return respond({ ok: false, message: m.origin }, 403);
  }

  if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) {
    return respond({ ok: false, message: m.tooLarge }, 413);
  }

  const ip = clientIp(req);
  const rate = limiter(ip);
  if (!rate.allowed) {
    const res = respond({ ok: false, message: m.rateLimited }, 429);
    res.headers.set("Retry-After", String(rate.retryAfter));
    return res;
  }

  let raw: Record<string, unknown>;
  try {
    raw = isForm ? Object.fromEntries(await req.formData()) : ((await req.json()) as Record<string, unknown>);
  } catch {
    return respond({ ok: false, message: m.unreadable }, 400);
  }

  const { data, honeypot, startedAt, turnstileToken } = normalizeContactPayload(raw);

  if (looksLikeSpam(honeypot, startedAt)) {
    // Bots get a generic failure; nothing is sent.
    return respond({ ok: false, message: m.spam }, 400);
  }

  const validation = validateContact(data, locale);
  if (!validation.success) {
    return respond({ ok: false, message: m.invalid, fieldErrors: validation.fieldErrors }, 422);
  }

  if (!(await verifyTurnstile(turnstileToken, ip === "unknown" ? undefined : ip))) {
    return respond({ ok: false, message: m.turnstile }, 400);
  }

  if (!isEmailConfigured) {
    return respond({ ok: false, message: m.unavailable }, 503);
  }

  try {
    await sendContactEmail(validation.data, locale);
  } catch (error) {
    console.error("[contact] send failed", error);
    return respond({ ok: false, message: m.failed }, 502);
  }

  return respond({ ok: true, message: m.sent }, 200);
}

export function GET() {
  return NextResponse.json({ ok: false, message: "Method not allowed" }, { status: 405, headers: { Allow: "POST" } });
}
