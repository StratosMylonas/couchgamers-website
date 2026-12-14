import { z } from "zod";
import type { Locale } from "@/lib/i18n/config";

export const CONTACT_TOPICS = [
  { value: "general", label: "Γενική ερώτηση", labelEn: "General question" },
  { value: "partnership", label: "Συνεργασία / χορηγία", labelEn: "Partnership / sponsorship" },
  { value: "press", label: "Τύπος & media", labelEn: "Press & media" },
  { value: "community", label: "Κοινότητα & events", labelEn: "Community & events" },
  { value: "other", label: "Κάτι άλλο", labelEn: "Something else" },
] as const;

export type ContactTopic = (typeof CONTACT_TOPICS)[number]["value"];

export const topicLabel = (topic: (typeof CONTACT_TOPICS)[number], locale: Locale) => (locale === "en" ? topic.labelEn : topic.label);

/** Submissions faster than this after the form rendered are treated as bots. */
export const MIN_FILL_MS = 3000;

const MESSAGES = {
  el: {
    nameMin: "Γράψε το όνομά σου (τουλάχιστον 2 χαρακτήρες).",
    nameMax: "Το όνομα είναι πολύ μεγάλο.",
    emailMax: "Το email είναι πολύ μεγάλο.",
    email: "Το email δεν φαίνεται σωστό.",
    topic: "Διάλεξε θέμα.",
    company: "Πολύ μεγάλο όνομα εταιρείας.",
    messageMin: "Το μήνυμα χρειάζεται τουλάχιστον 20 χαρακτήρες.",
    messageMax: "Το μήνυμα ξεπερνά τους 5.000 χαρακτήρες.",
    consent: "Χρειαζόμαστε τη συγκατάθεσή σου για να απαντήσουμε.",
  },
  en: {
    nameMin: "Enter your name (at least 2 characters).",
    nameMax: "That name is too long.",
    emailMax: "That email is too long.",
    email: "That email doesn’t look right.",
    topic: "Choose a topic.",
    company: "That company name is too long.",
    messageMin: "Your message needs at least 20 characters.",
    messageMax: "Your message is over 5,000 characters.",
    consent: "We need your consent to reply.",
  },
} satisfies Record<Locale, Record<string, string>>;

function buildSchema(locale: Locale) {
  const m = MESSAGES[locale];
  return z.object({
    name: z.string().trim().min(2, m.nameMin).max(80, m.nameMax),
    email: z.string().trim().max(160, m.emailMax).pipe(z.email(m.email)),
    topic: z.enum(CONTACT_TOPICS.map((t) => t.value) as [ContactTopic, ...ContactTopic[]], m.topic),
    company: z.string().trim().max(120, m.company).optional().default(""),
    message: z.string().trim().min(20, m.messageMin).max(5000, m.messageMax),
    consent: z.literal(true, m.consent),
  });
}

export const contactSchema = buildSchema("el");
const SCHEMAS: Record<Locale, typeof contactSchema> = { el: contactSchema, en: buildSchema("en") };

export type ContactInput = z.infer<typeof contactSchema>;
export type FieldErrors = Partial<Record<keyof ContactInput, string>>;

export interface ContactResponse {
  ok: boolean;
  message: string;
  fieldErrors?: FieldErrors;
}

/** Normalises FormData / JSON into the shape the schema expects. */
export function normalizeContactPayload(raw: Record<string, unknown>) {
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  return {
    data: {
      name: str(raw.name),
      email: str(raw.email),
      topic: str(raw.topic),
      company: str(raw.company),
      message: str(raw.message),
      consent: raw.consent === true || raw.consent === "on" || raw.consent === "true",
    },
    honeypot: str(raw.website),
    startedAt: Number(str(raw.startedAt) || raw.startedAt || 0),
    turnstileToken: str(raw["cf-turnstile-response"]),
  };
}

export function validateContact(
  data: unknown,
  locale: Locale = "el",
): { success: true; data: ContactInput } | { success: false; fieldErrors: FieldErrors } {
  const result = SCHEMAS[locale].safeParse(data);
  if (result.success) return { success: true, data: result.data };
  const fieldErrors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0] as keyof ContactInput | undefined;
    if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return { success: false, fieldErrors };
}

/** True when the submission looks automated (honeypot filled or submitted too fast). */
export function looksLikeSpam(honeypot: string, startedAt: number, now = Date.now()): boolean {
  if (honeypot.trim()) return true;
  if (!Number.isFinite(startedAt) || startedAt <= 0) return true;
  const elapsed = now - startedAt;
  return elapsed < MIN_FILL_MS || elapsed > 1000 * 60 * 60 * 24;
}
