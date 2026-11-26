import { NextResponse, type NextRequest } from "next/server";
import { looksLikeSpam, normalizeContactPayload, validateContact, type ContactResponse } from "@/lib/contact";
import { isEmailConfigured, sendContactEmail, verifyTurnstile } from "@/lib/email";
import { createRateLimiter } from "@/lib/rate-limit";
import { DEFAULT_EMAIL } from "@/lib/site";

const limiter = createRateLimiter({ limit: 5, windowMs: 10 * 60 * 1000 });
const MAX_BODY_BYTES = 20_000;

function clientIp(req: NextRequest): string {
  return req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

export async function POST(req: NextRequest) {
  const contentType = req.headers.get("content-type") ?? "";
  const isForm = contentType.includes("application/x-www-form-urlencoded") || contentType.includes("multipart/form-data");

  /** No-JS submissions get a redirect back to the page; fetch submissions get JSON. */
  const respond = (body: ContactResponse, status: number) => {
    if (isForm) {
      const url = new URL("/contact", req.nextUrl.origin);
      url.searchParams.set("status", body.ok ? "sent" : status === 429 ? "rate-limited" : status === 503 ? "unavailable" : "error");
      return NextResponse.redirect(url, 303);
    }
    return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
  };

  const origin = req.headers.get("origin");
  if (origin && origin !== req.nextUrl.origin) {
    return respond({ ok: false, message: "Μη έγκυρη προέλευση αιτήματος." }, 403);
  }

  if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) {
    return respond({ ok: false, message: "Το μήνυμα είναι πολύ μεγάλο." }, 413);
  }

  const ip = clientIp(req);
  const rate = limiter(ip);
  if (!rate.allowed) {
    const res = respond({ ok: false, message: "Πολλά μηνύματα σε λίγο χρόνο. Δοκίμασε ξανά σε λίγα λεπτά." }, 429);
    res.headers.set("Retry-After", String(rate.retryAfter));
    return res;
  }

  let raw: Record<string, unknown>;
  try {
    raw = isForm ? Object.fromEntries(await req.formData()) : ((await req.json()) as Record<string, unknown>);
  } catch {
    return respond({ ok: false, message: "Δεν μπορέσαμε να διαβάσουμε τη φόρμα." }, 400);
  }

  const { data, honeypot, startedAt, turnstileToken } = normalizeContactPayload(raw);

  if (looksLikeSpam(honeypot, startedAt)) {
    // Bots get a generic failure; nothing is sent.
    return respond({ ok: false, message: "Η αποστολή απορρίφθηκε. Αν είσαι άνθρωπος, περίμενε λίγα δευτερόλεπτα και ξαναδοκίμασε." }, 400);
  }

  const validation = validateContact(data);
  if (!validation.success) {
    return respond({ ok: false, message: "Έλεγξε τα πεδία της φόρμας.", fieldErrors: validation.fieldErrors }, 422);
  }

  if (!(await verifyTurnstile(turnstileToken, ip === "unknown" ? undefined : ip))) {
    return respond({ ok: false, message: "Η επαλήθευση κατά των bots απέτυχε. Ανανέωσε τη σελίδα και δοκίμασε ξανά." }, 400);
  }

  if (!isEmailConfigured) {
    return respond(
      { ok: false, message: `Η φόρμα δεν είναι διαθέσιμη αυτή τη στιγμή. Στείλε μας απευθείας στο ${DEFAULT_EMAIL}.` },
      503,
    );
  }

  try {
    await sendContactEmail(validation.data);
  } catch (error) {
    console.error("[contact] send failed", error);
    return respond({ ok: false, message: `Κάτι πήγε στραβά στην αποστολή. Δοκίμασε ξανά ή γράψε μας στο ${DEFAULT_EMAIL}.` }, 502);
  }

  return respond({ ok: true, message: "Το μήνυμά σου στάλθηκε! Θα σου απαντήσουμε το συντομότερο." }, 200);
}

export function GET() {
  return NextResponse.json({ ok: false, message: "Method not allowed" }, { status: 405, headers: { Allow: "POST" } });
}
