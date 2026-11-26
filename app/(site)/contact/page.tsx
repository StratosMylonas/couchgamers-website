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

const DESCRIPTION = "Επικοινώνησε με τους CouchGamers για συνεργασίες, ερωτήσεις, τύπο ή απλώς για να πεις ένα γεια.";

export const metadata: Metadata = buildMetadata({ title: "Επικοινωνία", description: DESCRIPTION, path: "/contact" });

const STATUS_MESSAGES: Record<string, { ok: boolean; text: string }> = {
  sent: { ok: true, text: "Το μήνυμά σου στάλθηκε! Θα σου απαντήσουμε το συντομότερο." },
  error: { ok: false, text: "Η αποστολή απέτυχε. Έλεγξε τα πεδία και δοκίμασε ξανά." },
  "rate-limited": { ok: false, text: "Πολλά μηνύματα σε λίγο χρόνο. Δοκίμασε ξανά σε λίγα λεπτά." },
  unavailable: { ok: false, text: "Η φόρμα δεν είναι διαθέσιμη αυτή τη στιγμή. Στείλε μας απευθείας email." },
};

export default async function ContactPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await connection();
  const [sp, settings] = await Promise.all([searchParams, getSettings()]);
  const topic = param(sp, "topic");
  const statusKey = param(sp, "status");
  const status = statusKey ? STATUS_MESSAGES[statusKey] : undefined;
  const turnstileSiteKey = process.env.TURNSTILE_SECRET_KEY ? process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY : undefined;
  const socials = settings.socials.filter((s) => s.platform !== "email");
  // Rendered once per request (see connection()); feeds the minimum fill-time spam check for no-JS submissions.
  // eslint-disable-next-line react-hooks/purity
  const renderedAt = Date.now();

  return (
    <>
      <PageHeader title="Επικοινωνία" kicker="Γράψε μας" description={DESCRIPTION} breadcrumbs={[{ name: "Επικοινωνία", href: "/contact" }]} />
      <div className="container-site grid gap-12 py-10 sm:py-14 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-16">
        <section aria-labelledby="form-heading">
          <h2 id="form-heading" className="mb-6 text-2xl font-extrabold">
            Φόρμα επικοινωνίας
          </h2>
          {status ? (
            <p
              role="status"
              className={
                status.ok
                  ? "mb-6 rounded-md border border-success/40 bg-success/10 px-4 py-3 text-sm"
                  : "mb-6 rounded-md border border-danger/40 bg-danger/10 px-4 py-3 text-sm"
              }
            >
              {status.text}
            </p>
          ) : null}
          {!isEmailConfigured && process.env.NODE_ENV === "development" ? (
            <p className="mb-6 rounded-md border border-warning/40 bg-warning/10 px-4 py-3 text-sm">
              Development: δεν έχει ρυθμιστεί πάροχος email (RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL). Η φόρμα
              εμφανίζεται για δοκιμές, αλλά ο server θα απαντήσει με σφάλμα 503 αντί να «προσποιηθεί» επιτυχία.
            </p>
          ) : null}
          {isEmailConfigured || process.env.NODE_ENV === "development" ? (
            <ContactForm defaultTopic={topic} renderedAt={renderedAt} turnstileSiteKey={turnstileSiteKey} fallbackEmail={settings.contactEmail} />
          ) : (
            <div className="rounded-md border border-dashed border-line-strong p-6 text-fg-muted">
              <p className="font-semibold text-fg">Η φόρμα δεν είναι ενεργή αυτή τη στιγμή.</p>
              <p className="mt-2">
                Μέχρι να ενεργοποιηθεί, στείλε μας απευθείας στο{" "}
                <a href={`mailto:${settings.contactEmail}`} className="font-semibold text-fg underline underline-offset-4">
                  {settings.contactEmail}
                </a>
                .
              </p>
            </div>
          )}
        </section>

        <aside className="space-y-8" aria-label="Άλλοι τρόποι επικοινωνίας">
          <div className="rounded-md border border-line bg-surface-1 p-6">
            <h2 className="text-lg font-extrabold">Email</h2>
            <p className="mt-1 text-sm text-fg-muted">Για όλα — από ερωτήσεις μέχρι συνεργασίες.</p>
            <a href={`mailto:${settings.contactEmail}`} className="mt-4 inline-flex items-center gap-2 font-semibold text-brand-text hover:underline">
              <MailIcon className="size-4" /> {settings.contactEmail}
            </a>
            {settings.businessEmail !== settings.contactEmail ? (
              <p className="mt-3 text-sm text-fg-muted">
                Συνεργασίες:{" "}
                <a href={`mailto:${settings.businessEmail}`} className="font-semibold text-fg hover:underline">
                  {settings.businessEmail}
                </a>
              </p>
            ) : null}
          </div>
          <div className="rounded-md border border-line bg-surface-1 p-6">
            <h2 className="text-lg font-extrabold">Για brands</h2>
            <p className="mt-1 text-sm text-fg-muted">Δες το κοινό μας, τις μορφές συνεργασίας και κατέβασε το media kit.</p>
            <Link href="/partnerships" className="btn btn-secondary btn-sm mt-4">
              Συνεργασίες & media kit
            </Link>
          </div>
          <div>
            <h2 className="mb-3 text-lg font-extrabold">Social</h2>
            <SocialLinks links={socials} variant="list" />
          </div>
        </aside>
      </div>
      <JsonLd data={webPageJsonLd({ path: "/contact", name: "Επικοινωνία", description: DESCRIPTION, type: "ContactPage" })} />
    </>
  );
}
