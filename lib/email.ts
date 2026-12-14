import "server-only";
import type { ContactInput } from "./contact";
import { CONTACT_TOPICS } from "./contact";
import type { Locale } from "./i18n/config";

/**
 * Transactional email for the contact form. Provider is chosen by
 * EMAIL_PROVIDER (currently "resend"; defaults to resend when RESEND_API_KEY is set).
 * All credentials stay on the server.
 */
const provider = (process.env.EMAIL_PROVIDER ?? (process.env.RESEND_API_KEY ? "resend" : "")).toLowerCase();
const to = process.env.CONTACT_TO_EMAIL?.trim();
const from = process.env.CONTACT_FROM_EMAIL?.trim();

export const isEmailConfigured = provider === "resend" && Boolean(process.env.RESEND_API_KEY && to && from);

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function buildContactEmail(input: ContactInput, locale: Locale = "el") {
  const topic = CONTACT_TOPICS.find((t) => t.value === input.topic)?.label ?? input.topic;
  const subject = `[couchgamers.gr] ${topic} — ${input.name}`.replace(/[\r\n]+/g, " ").slice(0, 180);
  const lines = [
    `Όνομα: ${input.name}`,
    `Email: ${input.email}`,
    input.company ? `Εταιρεία / brand: ${input.company}` : null,
    `Θέμα: ${topic}`,
    locale === "en" ? "Γλώσσα: English (στάλθηκε από την αγγλική σελίδα)" : null,
    "",
    input.message,
  ].filter((l): l is string => l !== null);
  const text = lines.join("\n");
  const html = `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.5">${lines
    .map((l) => (l ? `<p style="margin:0 0 6px">${escapeHtml(l).replace(/\n/g, "<br>")}</p>` : "<hr>"))
    .join("")}</div>`;
  return { subject, text, html };
}

export async function sendContactEmail(input: ContactInput, locale: Locale = "el"): Promise<void> {
  if (!isEmailConfigured) throw new Error("Email provider is not configured");
  const { subject, text, html } = buildContactEmail(input, locale);
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: to!.split(",").map((s) => s.trim()), reply_to: input.email, subject, text, html }),
    signal: AbortSignal.timeout(10_000),
    cache: "no-store",
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Resend responded ${res.status}: ${detail.slice(0, 300)}`);
  }
}

export const isTurnstileConfigured = Boolean(process.env.TURNSTILE_SECRET_KEY && process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);

export async function verifyTurnstile(token: string, ip?: string): Promise<boolean> {
  if (!isTurnstileConfigured) return true;
  if (!token) return false;
  try {
    const body = new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY!, response: token });
    if (ip) body.set("remoteip", ip);
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
      signal: AbortSignal.timeout(5000),
      cache: "no-store",
    });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch (error) {
    console.error("[contact] turnstile verification failed", error);
    return false;
  }
}
