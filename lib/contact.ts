import { z } from "zod";

export const CONTACT_TOPICS = [
  { value: "general", label: "Γενική ερώτηση" },
  { value: "partnership", label: "Συνεργασία / χορηγία" },
  { value: "press", label: "Τύπος & media" },
  { value: "community", label: "Κοινότητα & events" },
  { value: "other", label: "Κάτι άλλο" },
] as const;

export type ContactTopic = (typeof CONTACT_TOPICS)[number]["value"];

/** Submissions faster than this after the form rendered are treated as bots. */
export const MIN_FILL_MS = 3000;

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Γράψε το όνομά σου (τουλάχιστον 2 χαρακτήρες).").max(80, "Το όνομα είναι πολύ μεγάλο."),
  email: z.string().trim().max(160, "Το email είναι πολύ μεγάλο.").pipe(z.email("Το email δεν φαίνεται σωστό.")),
  topic: z.enum(CONTACT_TOPICS.map((t) => t.value) as [ContactTopic, ...ContactTopic[]], "Διάλεξε θέμα."),
  company: z.string().trim().max(120, "Πολύ μεγάλο όνομα εταιρείας.").optional().default(""),
  message: z.string().trim().min(20, "Το μήνυμα χρειάζεται τουλάχιστον 20 χαρακτήρες.").max(5000, "Το μήνυμα ξεπερνά τους 5.000 χαρακτήρες."),
  consent: z.literal(true, "Χρειαζόμαστε τη συγκατάθεσή σου για να απαντήσουμε."),
});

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

export function validateContact(data: unknown): { success: true; data: ContactInput } | { success: false; fieldErrors: FieldErrors } {
  const result = contactSchema.safeParse(data);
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
