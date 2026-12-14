import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { PageHeader } from "@/components/ui/PageHeader";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { ContactForm } from "@/components/contact/ContactForm";
import { MailIcon } from "@/components/icons";
import { JsonLd } from "@/components/seo/JsonLd";
import { getSettings } from "@/lib/content";
import { isEmailConfigured } from "@/lib/email";
import { buildMetadata } from "@/lib/seo/metadata";
import { webPageJsonLd } from "@/lib/seo/jsonld";
import { param, type SearchParams } from "@/lib/params";
import { getDictionary, localePath, type Locale } from "@/lib/i18n";

const COPY = {
  el: {
    title: "Επικοινωνία",
    kicker: "Γράψε μας",
    description: "Επικοινώνησε με τους CouchGamers για συνεργασίες, ερωτήσεις, τύπο ή απλώς για να πεις ένα γεια.",
    formHeading: "Φόρμα επικοινωνίας",
    status: {
      sent: "Το μήνυμά σου στάλθηκε! Θα σου απαντήσουμε το συντομότερο.",
      error: "Η αποστολή απέτυχε. Έλεγξε τα πεδία και δοκίμασε ξανά.",
      "rate-limited": "Πολλά μηνύματα σε λίγο χρόνο. Δοκίμασε ξανά σε λίγα λεπτά.",
      unavailable: "Η φόρμα δεν είναι διαθέσιμη αυτή τη στιγμή. Στείλε μας απευθείας email.",
    },
    devNotice:
      "Development: δεν έχει ρυθμιστεί πάροχος email (RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL). Η φόρμα εμφανίζεται για δοκιμές, αλλά ο server θα απαντήσει με σφάλμα 503 αντί να «προσποιηθεί» επιτυχία.",
    inactive: "Η φόρμα δεν είναι ενεργή αυτή τη στιγμή.",
    inactiveText: "Μέχρι να ενεργοποιηθεί, στείλε μας απευθείας στο",
    other: "Άλλοι τρόποι επικοινωνίας",
    emailText: "Για όλα — από ερωτήσεις μέχρι συνεργασίες.",
    partnershipsLabel: "Συνεργασίες",
    brands: "Για brands",
    brandsText: "Δες το κοινό μας, τις μορφές συνεργασίας και κατέβασε το media kit.",
    brandsCta: "Συνεργασίες & media kit",
  },
  en: {
    title: "Contact",
    kicker: "Get in touch",
    description: "Contact CouchGamers about partnerships, questions, press — or just to say hello. We read English and Greek.",
    formHeading: "Contact form",
    status: {
      sent: "Your message has been sent! We’ll get back to you as soon as we can.",
      error: "Sending failed. Check the fields and try again.",
      "rate-limited": "Too many messages in a short time. Please try again in a few minutes.",
      unavailable: "The form isn’t available right now. Please email us directly.",
    },
    devNotice:
      "Development: no email provider is configured (RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL). The form is shown for testing, but the server will answer with a 503 error instead of pretending it succeeded.",
    inactive: "The form isn’t active right now.",
    inactiveText: "Until it is, email us directly at",
    other: "Other ways to reach us",
    emailText: "For everything — from questions to partnerships.",
    partnershipsLabel: "Partnerships",
    brands: "For brands",
    brandsText: "See our audience and partnership formats, and download the media kit.",
    brandsCta: "Partnerships & media kit",
  },
} satisfies Record<Locale, { status: Record<string, string> } & Record<string, unknown>>;

export function contactMetadata(locale: Locale): Metadata {
  const t = COPY[locale];
  return buildMetadata({ title: t.title, description: t.description, path: localePath(locale, "/contact") });
}

export async function ContactView({ locale, searchParams }: { locale: Locale; searchParams: Promise<SearchParams> }) {
  await connection();
  const [sp, settings] = await Promise.all([searchParams, getSettings(locale)]);
  const t = COPY[locale];
  const path = localePath(locale, "/contact");
  const topic = param(sp, "topic");
  const statusKey = param(sp, "status") as keyof typeof t.status | undefined;
  const statusText = statusKey && statusKey in t.status ? t.status[statusKey] : undefined;
  const statusOk = statusKey === "sent";
  const turnstileSiteKey = process.env.TURNSTILE_SECRET_KEY ? process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY : undefined;
  const socials = settings.socials.filter((s) => s.platform !== "email");
  // Rendered once per request (see connection()); feeds the minimum fill-time spam check for no-JS submissions.
  // eslint-disable-next-line react-hooks/purity
  const renderedAt = Date.now();

  return (
    <>
      <PageHeader title={t.title} kicker={t.kicker} description={t.description} breadcrumbs={[{ name: t.title, href: path }]} locale={locale} />
      <div className="container-site grid gap-12 py-10 sm:py-14 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-16">
        <section aria-labelledby="form-heading">
          <h2 id="form-heading" className="mb-6 text-2xl font-extrabold">
            {t.formHeading}
          </h2>
          {statusText ? (
            <p
              role="status"
              className={
                statusOk
                  ? "mb-6 rounded-md border border-success/40 bg-success/10 px-4 py-3 text-sm"
                  : "mb-6 rounded-md border border-danger/40 bg-danger/10 px-4 py-3 text-sm"
              }
            >
              {statusText}
            </p>
          ) : null}
          {!isEmailConfigured && process.env.NODE_ENV === "development" ? (
            <p className="mb-6 rounded-md border border-warning/40 bg-warning/10 px-4 py-3 text-sm">{t.devNotice}</p>
          ) : null}
          {isEmailConfigured || process.env.NODE_ENV === "development" ? (
            <ContactForm
              defaultTopic={topic}
              renderedAt={renderedAt}
              turnstileSiteKey={turnstileSiteKey}
              fallbackEmail={settings.contactEmail}
              locale={locale}
            />
          ) : (
            <div className="rounded-md border border-dashed border-line-strong p-6 text-fg-muted">
              <p className="font-semibold text-fg">{t.inactive}</p>
              <p className="mt-2">
                {t.inactiveText}{" "}
                <a href={`mailto:${settings.contactEmail}`} className="font-semibold text-fg underline underline-offset-4">
                  {settings.contactEmail}
                </a>
                .
              </p>
            </div>
          )}
        </section>

        <aside className="space-y-8" aria-label={t.other}>
          <div className="rounded-md border border-line bg-surface-1 p-6">
            <h2 className="text-lg font-extrabold">Email</h2>
            <p className="mt-1 text-sm text-fg-muted">{t.emailText}</p>
            <a href={`mailto:${settings.contactEmail}`} className="mt-4 inline-flex items-center gap-2 font-semibold text-brand-text hover:underline">
              <MailIcon className="size-4" /> {settings.contactEmail}
            </a>
            {settings.businessEmail !== settings.contactEmail ? (
              <p className="mt-3 text-sm text-fg-muted">
                {t.partnershipsLabel}:{" "}
                <a href={`mailto:${settings.businessEmail}`} className="font-semibold text-fg hover:underline">
                  {settings.businessEmail}
                </a>
              </p>
            ) : null}
          </div>
          <div className="rounded-md border border-line bg-surface-1 p-6">
            <h2 className="text-lg font-extrabold">{t.brands}</h2>
            <p className="mt-1 text-sm text-fg-muted">{t.brandsText}</p>
            <Link href={localePath(locale, "/partnerships")} className="btn btn-secondary btn-sm mt-4">
              {t.brandsCta}
            </Link>
          </div>
          <div>
            <h2 className="mb-3 text-lg font-extrabold">Social</h2>
            <SocialLinks links={socials} variant="list" newTabLabel={getDictionary(locale).a11y.newTab} />
          </div>
        </aside>
      </div>
      <JsonLd data={webPageJsonLd({ path, name: t.title, description: t.description, type: "ContactPage", locale })} />
    </>
  );
}
