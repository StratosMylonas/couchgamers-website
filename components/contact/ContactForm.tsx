"use client";

import Link from "next/link";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { CONTACT_TOPICS, normalizeContactPayload, topicLabel, validateContact, type ContactResponse, type FieldErrors } from "@/lib/contact";
import { CheckIcon } from "@/components/icons";
import { cn } from "@/lib/cn";
import { LOCALE_META, localePath, type Locale } from "@/lib/i18n/config";

const COPY = {
  el: {
    checkFields: "Έλεγξε τα σημειωμένα πεδία.",
    failed: (email: string) => `Κάτι πήγε στραβά. Γράψε μας στο ${email}.`,
    offline: (email: string) => `Δεν υπάρχει σύνδεση με τον server. Δοκίμασε ξανά ή γράψε μας στο ${email}.`,
    thanks: "Ευχαριστούμε!",
    another: "Νέο μήνυμα",
    name: "Όνομα",
    topic: "Θέμα",
    company: "Εταιρεία / brand",
    optional: "(προαιρετικό)",
    message: "Μήνυμα",
    consentBefore: "Συμφωνώ να χρησιμοποιηθούν τα στοιχεία μου μόνο για να λάβω απάντηση, σύμφωνα με την",
    consentLink: "πολιτική απορρήτου",
    sending: "Αποστολή…",
    send: "Αποστολή μηνύματος",
  },
  en: {
    checkFields: "Please check the highlighted fields.",
    failed: (email: string) => `Something went wrong. Email us at ${email}.`,
    offline: (email: string) => `Couldn’t reach the server. Try again or email us at ${email}.`,
    thanks: "Thank you!",
    another: "New message",
    name: "Name",
    topic: "Topic",
    company: "Company / brand",
    optional: "(optional)",
    message: "Message",
    consentBefore: "I agree that my details will only be used to reply to me, in line with the",
    consentLink: "privacy policy",
    sending: "Sending…",
    send: "Send message",
  },
};

interface Props {
  defaultTopic?: string;
  renderedAt: number;
  turnstileSiteKey?: string;
  fallbackEmail: string;
  locale?: Locale;
}

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "success"; message: string } | { kind: "error"; message: string };

const MAX_MESSAGE = 5000;

function FieldError({ id, error }: { id: string; error?: string }) {
  if (!error) return null;
  return (
    <p id={id} className="mt-1.5 text-sm font-medium text-danger">
      {error}
    </p>
  );
}

export function ContactForm({ defaultTopic, renderedAt, turnstileSiteKey, fallbackEmail, locale = "el" }: Props) {
  const t = COPY[locale];
  const endpoint = locale === "en" ? "/api/contact?locale=en" : "/api/contact";
  const formRef = useRef<HTMLFormElement>(null);
  const startedAt = useRef(renderedAt);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [messageLength, setMessageLength] = useState(0);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const raw = Object.fromEntries(new FormData(form));
    raw.startedAt = String(startedAt.current);
    const { data } = normalizeContactPayload(raw);
    const validation = validateContact(data, locale);
    if (!validation.success) {
      setErrors(validation.fieldErrors);
      setStatus({ kind: "error", message: t.checkFields });
      const first = Object.keys(validation.fieldErrors)[0];
      if (first) (form.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }

    setErrors({});
    setStatus({ kind: "sending" });
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(raw),
      });
      const body = (await res.json().catch(() => null)) as ContactResponse | null;
      if (res.ok && body?.ok) {
        setStatus({ kind: "success", message: body.message });
        form.reset();
        setMessageLength(0);
        return;
      }
      if (body?.fieldErrors) setErrors(body.fieldErrors);
      setStatus({ kind: "error", message: body?.message ?? t.failed(fallbackEmail) });
      (window as { turnstile?: { reset: () => void } }).turnstile?.reset();
    } catch {
      setStatus({ kind: "error", message: t.offline(fallbackEmail) });
    }
  }

  if (status.kind === "success") {
    return (
      <div role="status" className="rounded-lg border border-success/40 bg-success/10 p-8">
        <span className="flex size-12 items-center justify-center rounded-full bg-success/20 text-success">
          <CheckIcon className="size-6" />
        </span>
        <h2 className="mt-4 text-2xl font-extrabold">{t.thanks}</h2>
        <p className="mt-2 text-fg-muted">{status.message}</p>
        <button type="button" className="btn btn-secondary mt-6" onClick={() => setStatus({ kind: "idle" })}>
          {t.another}
        </button>
      </div>
    );
  }

  const fieldProps = (name: keyof FieldErrors) => ({
    id: `contact-${name}`,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `contact-${name}-error` : undefined,
  });

  return (
    <form ref={formRef} action={endpoint} method="post" onSubmit={onSubmit} noValidate className="space-y-5">
      {turnstileSiteKey ? <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="lazyOnload" /> : null}
      <input type="hidden" name="startedAt" value={renderedAt} />

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="mb-1.5 block text-sm font-semibold">
            {t.name} <span className="text-brand-text">*</span>
          </label>
          <input {...fieldProps("name")} type="text" autoComplete="name" required minLength={2} maxLength={80} className="field" />
          <FieldError id="contact-name-error" error={errors.name} />
        </div>
        <div>
          <label htmlFor="contact-email" className="mb-1.5 block text-sm font-semibold">
            Email <span className="text-brand-text">*</span>
          </label>
          <input {...fieldProps("email")} type="email" autoComplete="email" required maxLength={160} className="field" />
          <FieldError id="contact-email-error" error={errors.email} />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-topic" className="mb-1.5 block text-sm font-semibold">
            {t.topic} <span className="text-brand-text">*</span>
          </label>
          <select {...fieldProps("topic")} defaultValue={CONTACT_TOPICS.some((topic) => topic.value === defaultTopic) ? defaultTopic : "general"} className="field">
            {CONTACT_TOPICS.map((topic) => (
              <option key={topic.value} value={topic.value}>
                {topicLabel(topic, locale)}
              </option>
            ))}
          </select>
          <FieldError id="contact-topic-error" error={errors.topic} />
        </div>
        <div>
          <label htmlFor="contact-company" className="mb-1.5 block text-sm font-semibold">
            {t.company} <span className="font-normal text-fg-subtle">{t.optional}</span>
          </label>
          <input {...fieldProps("company")} type="text" autoComplete="organization" maxLength={120} className="field" />
          <FieldError id="contact-company-error" error={errors.company} />
        </div>
      </div>

      <div>
        <div className="mb-1.5 flex items-baseline justify-between gap-4">
          <label htmlFor="contact-message" className="block text-sm font-semibold">
            {t.message} <span className="text-brand-text">*</span>
          </label>
          <span className={cn("text-xs tabular-nums", messageLength > MAX_MESSAGE ? "text-danger" : "text-fg-subtle")} aria-live="polite">
            {messageLength.toLocaleString(LOCALE_META[locale].intl)}/{MAX_MESSAGE.toLocaleString(LOCALE_META[locale].intl)}
          </span>
        </div>
        <textarea
          {...fieldProps("message")}
          rows={7}
          required
          minLength={20}
          maxLength={MAX_MESSAGE}
          onChange={(e) => setMessageLength(e.currentTarget.value.length)}
          className="field min-h-40 resize-y py-3"
        />
        <FieldError id="contact-message-error" error={errors.message} />
      </div>

      {/* Honeypot: hidden from people and assistive tech, bots tend to fill it. */}
      <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div>
        <label className="flex items-start gap-3 text-sm text-fg-muted">
          <input
            type="checkbox"
            name="consent"
            required
            aria-invalid={errors.consent ? true : undefined}
            aria-describedby={errors.consent ? "contact-consent-error" : undefined}
            className="mt-0.5 size-4 shrink-0 accent-brand"
          />
          <span>
            {t.consentBefore}{" "}
            <Link href={localePath(locale, "/privacy-policy")} className="font-semibold text-fg underline underline-offset-4">
              {t.consentLink}
            </Link>
            .
          </span>
        </label>
        <FieldError id="contact-consent-error" error={errors.consent} />
      </div>

      {turnstileSiteKey ? <div className="cf-turnstile" data-sitekey={turnstileSiteKey} data-theme="dark" data-language={LOCALE_META[locale].htmlLang} /> : null}

      <div role="status" aria-live="polite">
        {status.kind === "error" ? (
          <p className="rounded-md border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-fg">{status.message}</p>
        ) : null}
      </div>

      <button type="submit" className="btn btn-primary w-full sm:w-auto" disabled={status.kind === "sending"} aria-disabled={status.kind === "sending"}>
        {status.kind === "sending" ? t.sending : t.send}
      </button>
    </form>
  );
}
