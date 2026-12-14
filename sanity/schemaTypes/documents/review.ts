import { defineArrayMember, defineField, defineType } from "sanity";
import { StarIcon } from "@sanity/icons/Star";
import { slugify } from "@/lib/slugify";
import { youtubeId } from "@/lib/embeds";
import { COPY_SOURCE_LABELS, PILLARS, VALUE_FOR_MONEY_LABELS, formatFinalScore, type PillarScoresInput } from "@/lib/reviews/framework";
import { resolveScoring } from "@/lib/reviews/scoring";
import { ReviewScoreInput } from "../../components/ReviewScoreInput";
import { pillarField } from "../objects/reviewPillar";
import { PLATFORM_OPTIONS, SAMPLE_FIELD_DESCRIPTION, languageField } from "../constants";

const hasContent = (value: unknown) => Array.isArray(value) && value.length > 0;

const toOptions = (labels: Record<string, string>) => Object.entries(labels).map(([value, title]) => ({ title, value }));
const COPY_SOURCE_OPTIONS = toOptions(COPY_SOURCE_LABELS);
const VALUE_FOR_MONEY_OPTIONS = toOptions(VALUE_FOR_MONEY_LABELS);

export const review = defineType({
  name: "review",
  title: "Review",
  type: "document",
  icon: StarIcon,
  description: "Ελεύθερο κείμενο με φωτογραφίες, και στο τέλος η κάρτα βαθμολογίας: 6 κατηγορίες με σταθερά βάρη, αυτόματη τελική βαθμολογία.",
  groups: [
    { name: "content", title: "Κείμενο", default: true },
    { name: "score", title: "Βαθμολογία & ετυμηγορία" },
    { name: "game", title: "Παιχνίδι & δοκιμή" },
    { name: "media", title: "Video" },
    { name: "meta", title: "Δημοσίευση" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    // --- Intro -------------------------------------------------------------
    defineField({
      name: "headline",
      title: "Τίτλος κριτικής",
      type: "string",
      group: "content",
      description: "Π.χ. «… review: Τρόμος στη μέση της Βόρειας Θάλασσας».",
      validation: (rule) => rule.required().max(120),
    }),
    defineField({
      name: "slug",
      title: "Slug (URL)",
      type: "slug",
      group: "content",
      description: "Μην το αλλάξεις μετά τη δημοσίευση: είναι η διεύθυνση της σελίδας.",
      options: {
        source: (doc) => (typeof doc.gameTitle === "string" ? `${doc.gameTitle} review` : ""),
        maxLength: 96,
        slugify: (input: string) => slugify(input),
      },
      validation: (rule) =>
        rule.required().custom((value) => (value?.current === "methodology" ? "Το «methodology» είναι δεσμευμένο για τη σελίδα «Πώς βαθμολογούμε»." : true)),
    }),
    defineField({
      name: "summary",
      title: "Σύντομη περίληψη",
      type: "text",
      rows: 3,
      group: "content",
      description: "Για κάρτες, αποτελέσματα αναζήτησης και κοινοποιήσεις.",
      validation: (rule) => rule.required().min(40).max(300),
    }),
    defineField({ name: "mainImage", title: "Κεντρική εικόνα", type: "accessibleImage", group: "content", validation: (rule) => rule.required() }),
    defineField({
      name: "body",
      title: "Κείμενο review",
      type: "blockContent",
      group: "content",
      description: "Όλο το review, με φωτογραφίες, galleries και video όπου χρειάζονται. Η κάρτα βαθμολογίας μπαίνει αυτόματα στο τέλος.",
      validation: (rule) => rule.required(),
    }),

    // --- Score card ---------------------------------------------------------
    defineField({
      name: "pillars",
      title: "Βαθμολογίες κατηγοριών",
      type: "object",
      group: "score",
      description: "Κάθε κατηγορία παίρνει 0–10 σε βήματα του 0,5. Τα βάρη είναι σταθερά· η τελική βαθμολογία υπολογίζεται αυτόματα και στρογγυλοποιείται στο 0,5.",
      components: { input: ReviewScoreInput },
      fields: PILLARS.map(pillarField),
      validation: (rule) => rule.custom((value) => (value ? true : "Βαθμολόγησε τις 6 κατηγορίες (ή σήμανε N/A όπου πραγματικά δεν εφαρμόζονται).")),
    }),
    defineField({
      name: "verdict",
      title: "Ετυμηγορία",
      type: "text",
      rows: 4,
      group: "score",
      description: "Σύντομη σύνοψη για την κάρτα βαθμολογίας στο τέλος του review.",
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "whoShouldPlay", title: "Για ποιον είναι", type: "text", rows: 2, group: "score", description: "Π.χ. «Για όσους αγαπούν το αργό, ατμοσφαιρικό horror»." }),
    defineField({ name: "pros", title: "Υπέρ", type: "array", group: "score", of: [{ type: "string" }], validation: (rule) => rule.required().min(1) }),
    defineField({ name: "cons", title: "Κατά", type: "array", group: "score", of: [{ type: "string" }], validation: (rule) => rule.required().min(1) }),
    defineField({
      name: "valueForMoney",
      title: "Αξία για τα χρήματα (προαιρετικό)",
      type: "object",
      group: "score",
      description: "Ξεχωριστά από τη βαθμολογία: δεν επηρεάζει τον τελικό βαθμό.",
      options: { collapsible: true, collapsed: true },
      fields: [
        defineField({ name: "rating", title: "Εκτίμηση", type: "string", options: { list: VALUE_FOR_MONEY_OPTIONS, layout: "radio" } }),
        defineField({ name: "note", title: "Σχόλιο", type: "text", rows: 2, description: "Π.χ. τιμή κατά τη δοκιμή, διάρκεια σε σχέση με την τιμή." }),
      ],
    }),
    defineField({
      name: "score",
      title: "Παλιά βαθμολογία (πριν το framework)",
      type: "number",
      group: "score",
      readOnly: true,
      description: "Διατηρείται για ιστορικούς λόγους και εμφανίζεται μόνο όσο οι 6 κατηγορίες είναι κενές. Νέα reviews δεν έχουν αυτό το πεδίο.",
      hidden: ({ value }) => typeof value !== "number",
    }),

    // --- Game & test ------------------------------------------------------
    defineField({ name: "gameTitle", title: "Τίτλος παιχνιδιού", type: "string", group: "game", validation: (rule) => rule.required() }),
    defineField({ name: "cover", title: "Εξώφυλλο παιχνιδιού", type: "accessibleImage", group: "game", description: "Κάθετη εικόνα (3:4)." }),
    defineField({ name: "developer", title: "Developer", type: "string", group: "game" }),
    defineField({ name: "publisher", title: "Publisher", type: "string", group: "game" }),
    defineField({ name: "releaseDate", title: "Ημερομηνία κυκλοφορίας", type: "date", group: "game" }),
    defineField({
      name: "platforms",
      title: "Διαθέσιμο σε",
      type: "array",
      group: "game",
      of: [{ type: "string" }],
      options: { list: PLATFORM_OPTIONS },
      validation: (rule) => rule.required().min(1),
    }),
    defineField({ name: "genres", title: "Είδος", type: "array", group: "game", of: [{ type: "string" }], options: { layout: "tags" } }),
    defineField({
      name: "reviewedPlatforms",
      title: "Πλατφόρμα(ες) δοκιμής",
      type: "array",
      group: "game",
      of: [{ type: "string" }],
      options: { list: PLATFORM_OPTIONS },
      description: "Η τεχνική βαθμολογία αφορά μόνο αυτές τις πλατφόρμες.",
      validation: (rule) =>
        rule.custom((value, context) =>
          hasContent(value) || typeof (context.document as { reviewedOn?: unknown } | undefined)?.reviewedOn === "string"
            ? true
            : "Δήλωσε σε ποια πλατφόρμα παίξαμε.",
        ),
    }),
    defineField({
      name: "reviewedOn",
      title: "Πλατφόρμα δοκιμής (παλιό πεδίο)",
      type: "string",
      group: "game",
      options: { list: PLATFORM_OPTIONS },
      readOnly: true,
      description: "Από παλιά reviews. Συμπλήρωσε το «Πλατφόρμα(ες) δοκιμής» παραπάνω.",
      hidden: ({ value }) => !value,
    }),
    defineField({ name: "buildVersion", title: "Έκδοση / build", type: "string", group: "game", description: "Π.χ. «v1.0.3 + day-one patch»." }),
    defineField({
      name: "reviewDate",
      title: "Ημερομηνία δοκιμής",
      type: "date",
      group: "game",
      description: "Πότε ολοκληρώθηκε η δοκιμή (patches αλλάζουν τα παιχνίδια).",
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "testSetup", title: "Setup δοκιμής", type: "text", rows: 2, group: "game", description: "Προαιρετικό. Π.χ. specs του PC, ανάλυση, mode (Quality/Performance)." }),
    defineField({
      name: "copySource",
      title: "Πώς αποκτήσαμε το παιχνίδι",
      type: "string",
      group: "game",
      options: { list: COPY_SOURCE_OPTIONS, layout: "radio" },
      description: "Για διαφάνεια· εμφανίζεται στη σελίδα.",
    }),
    defineField({ name: "copySourceNote", title: "Σημείωση", type: "string", group: "game", hidden: ({ document }) => !document?.copySource }),

    // --- Media ------------------------------------------------------------
    defineField({
      name: "videoUrl",
      title: "YouTube video review",
      type: "url",
      group: "media",
      description: "Προαιρετικό. Εμφανίζεται πάνω από την κάρτα βαθμολογίας· ίδιες βαθμολογίες και ετυμηγορία με το γραπτό review.",
      validation: (rule) => rule.uri({ scheme: ["https"] }).custom((value) => (!value || youtubeId(value) ? true : "Χρειάζεται σύνδεσμος YouTube video.")),
    }),

    // --- Meta -------------------------------------------------------------
    defineField({
      name: "authors",
      title: "Συντάκτες",
      type: "array",
      group: "meta",
      of: [defineArrayMember({ type: "reference", to: [{ type: "author" }] })],
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: "publishedAt",
      title: "Ημερομηνία δημοσίευσης",
      type: "datetime",
      group: "meta",
      initialValue: () => new Date().toISOString(),
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "updatedAt", title: "Ημερομηνία ενημέρωσης", type: "datetime", group: "meta" }),
    defineField({ name: "featured", title: "Προβεβλημένο", type: "boolean", group: "meta", initialValue: false }),
    languageField("meta"),
    defineField({ name: "isSample", title: "Περιεχόμενο δείγματος", type: "boolean", group: "meta", initialValue: false, description: SAMPLE_FIELD_DESCRIPTION }),
    defineField({ name: "seo", title: "SEO", type: "seo", group: "seo" }),
  ],
  orderings: [{ title: "Νεότερα πρώτα", name: "publishedDesc", by: [{ field: "publishedAt", direction: "desc" }] }],
  preview: {
    select: {
      title: "gameTitle",
      media: "cover",
      fallback: "mainImage",
      sample: "isSample",
      language: "language",
      legacy: "score",
      ...Object.fromEntries(PILLARS.flatMap((p) => [[`${p.key}Score`, `pillars.${p.key}.score`], [`${p.key}Na`, `pillars.${p.key}.notApplicable`]])),
    },
    prepare: (selection: Record<string, unknown>) => {
      const pillars = Object.fromEntries(
        PILLARS.map((p) => [p.key, { score: selection[`${p.key}Score`] as number | undefined, notApplicable: selection[`${p.key}Na`] as boolean | undefined }]),
      ) as PillarScoresInput;
      const scoring = resolveScoring(pillars, selection.legacy as number | undefined);
      const subtitle =
        scoring.kind === "framework"
          ? `Βαθμολογία ${formatFinalScore(scoring.final)}/10`
          : scoring.kind === "legacy"
            ? `Παλιά βαθμολογία ${formatFinalScore(scoring.final)}/10 · χρειάζεται βαθμολόγηση`
            : "Χρειάζεται βαθμολόγηση";
      const title = (selection.title as string | undefined) ?? "Χωρίς τίτλο";
      return {
        title: `${selection.sample ? "[ΔΕΙΓΜΑ] " : ""}${selection.language === "en" ? "[EN] " : ""}${title}`,
        subtitle,
        media: (selection.media ?? selection.fallback) as never,
      };
    },
  },
});
