import { defineArrayMember, defineField, defineType } from "sanity";
import { StarIcon } from "@sanity/icons/Star";
import { slugify } from "@/lib/slugify";
import { PLATFORM_OPTIONS, SAMPLE_FIELD_DESCRIPTION } from "../constants";

export const review = defineType({
  name: "review",
  title: "Review",
  type: "document",
  icon: StarIcon,
  groups: [
    { name: "content", title: "Κριτική", default: true },
    { name: "game", title: "Στοιχεία παιχνιδιού" },
    { name: "verdict", title: "Βαθμολογία & ετυμηγορία" },
    { name: "meta", title: "Δημοσίευση" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({ name: "gameTitle", title: "Τίτλος παιχνιδιού", type: "string", group: "game", validation: (rule) => rule.required() }),
    defineField({
      name: "slug",
      title: "Slug (URL)",
      type: "slug",
      group: "content",
      options: {
        source: (doc) => (typeof doc.gameTitle === "string" ? `${doc.gameTitle} review` : ""),
        maxLength: 96,
        slugify: (input: string) => slugify(input),
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "headline",
      title: "Τίτλος κριτικής",
      type: "string",
      group: "content",
      description: "Ο τίτλος του άρθρου, π.χ. «… review: Τρόμος στη μέση της Βόρειας Θάλασσας».",
      validation: (rule) => rule.required().max(120),
    }),
    defineField({
      name: "summary",
      title: "Σύντομη περίληψη",
      type: "text",
      rows: 3,
      group: "content",
      validation: (rule) => rule.required().min(40).max(300),
    }),
    defineField({ name: "cover", title: "Εξώφυλλο παιχνιδιού", type: "accessibleImage", group: "game", description: "Κάθετη εικόνα (3:4)." }),
    defineField({ name: "mainImage", title: "Κεντρικό artwork", type: "accessibleImage", group: "content", validation: (rule) => rule.required() }),
    defineField({ name: "body", title: "Κείμενο κριτικής", type: "blockContent", group: "content", validation: (rule) => rule.required() }),
    defineField({
      name: "gallery",
      title: "Screenshots",
      type: "array",
      group: "content",
      of: [defineArrayMember({ type: "accessibleImage" })],
      options: { layout: "grid" },
    }),
    defineField({ name: "developer", title: "Developer", type: "string", group: "game" }),
    defineField({ name: "publisher", title: "Publisher", type: "string", group: "game" }),
    defineField({ name: "releaseDate", title: "Ημερομηνία κυκλοφορίας", type: "date", group: "game" }),
    defineField({
      name: "platforms",
      title: "Πλατφόρμες",
      type: "array",
      group: "game",
      of: [{ type: "string" }],
      options: { list: PLATFORM_OPTIONS },
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: "reviewedOn",
      title: "Πλατφόρμα δοκιμής",
      type: "string",
      group: "game",
      options: { list: PLATFORM_OPTIONS },
      description: "Σε ποια πλατφόρμα παίξαμε για την κριτική.",
    }),
    defineField({ name: "genres", title: "Είδος", type: "array", group: "game", of: [{ type: "string" }], options: { layout: "tags" } }),
    defineField({
      name: "score",
      title: "Βαθμολογία (0–10)",
      type: "number",
      group: "verdict",
      description: "Η τελική βαθμολογία της συντακτικής ομάδας. Επιτρέπονται μισοί βαθμοί (π.χ. 8,5).",
      validation: (rule) =>
        rule
          .required()
          .min(0)
          .max(10)
          .custom((value) => (typeof value !== "number" || Number.isInteger(value * 2) ? true : "Μόνο ακέραιοι ή μισοί βαθμοί.")),
    }),
    defineField({ name: "pros", title: "Θετικά", type: "array", group: "verdict", of: [{ type: "string" }], validation: (rule) => rule.min(1) }),
    defineField({ name: "cons", title: "Αρνητικά", type: "array", group: "verdict", of: [{ type: "string" }], validation: (rule) => rule.min(1) }),
    defineField({ name: "verdict", title: "Τελική ετυμηγορία", type: "text", rows: 4, group: "verdict", validation: (rule) => rule.required() }),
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
    defineField({ name: "isSample", title: "Περιεχόμενο δείγματος", type: "boolean", group: "meta", initialValue: false, description: SAMPLE_FIELD_DESCRIPTION }),
    defineField({ name: "seo", title: "SEO", type: "seo", group: "seo" }),
  ],
  orderings: [{ title: "Νεότερα πρώτα", name: "publishedDesc", by: [{ field: "publishedAt", direction: "desc" }] }],
  preview: {
    select: { title: "gameTitle", score: "score", media: "cover", fallback: "mainImage", sample: "isSample" },
    prepare: ({ title, score, media, fallback, sample }) => ({
      title: `${sample ? "[ΔΕΙΓΜΑ] " : ""}${title ?? "Χωρίς τίτλο"}`,
      subtitle: typeof score === "number" ? `Βαθμολογία: ${score}/10` : "Χωρίς βαθμολογία",
      media: media ?? fallback,
    }),
  },
});
