import { defineArrayMember, defineField, defineType } from "sanity";
import { DocumentTextIcon } from "@sanity/icons/DocumentText";
import { slugify } from "@/lib/slugify";
import { SAMPLE_FIELD_DESCRIPTION, languageField } from "../constants";

export const article = defineType({
  name: "article",
  title: "Άρθρο",
  type: "document",
  icon: DocumentTextIcon,
  groups: [
    { name: "content", title: "Περιεχόμενο", default: true },
    { name: "meta", title: "Ταξινόμηση & δημοσίευση" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Τίτλος",
      type: "string",
      group: "content",
      validation: (rule) => rule.required().max(120),
    }),
    defineField({
      name: "slug",
      title: "Slug (URL)",
      type: "slug",
      group: "content",
      description: "Δημιουργείται αυτόματα από τον τίτλο με λατινικούς χαρακτήρες.",
      options: { source: "title", maxLength: 96, slugify: (input: string) => slugify(input) },
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "subtitle", title: "Υπότιτλος", type: "string", group: "content" }),
    defineField({
      name: "excerpt",
      title: "Περίληψη",
      type: "text",
      rows: 3,
      group: "content",
      description: "Εμφανίζεται στις κάρτες και ως προεπιλεγμένη περιγραφή SEO.",
      validation: (rule) => rule.required().min(40).max(300),
    }),
    defineField({
      name: "mainImage",
      title: "Κεντρική εικόνα",
      type: "accessibleImage",
      group: "content",
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "body", title: "Κείμενο", type: "blockContent", group: "content", validation: (rule) => rule.required() }),
    defineField({
      name: "authors",
      title: "Συντάκτες",
      type: "array",
      group: "meta",
      of: [defineArrayMember({ type: "reference", to: [{ type: "author" }] })],
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: "category",
      title: "Κατηγορία",
      type: "reference",
      group: "meta",
      to: [{ type: "category" }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "tags",
      title: "Tags",
      type: "array",
      group: "meta",
      of: [defineArrayMember({ type: "reference", to: [{ type: "tag" }] })],
    }),
    defineField({
      name: "publishedAt",
      title: "Ημερομηνία δημοσίευσης",
      type: "datetime",
      group: "meta",
      initialValue: () => new Date().toISOString(),
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "updatedAt",
      title: "Ημερομηνία ουσιαστικής ενημέρωσης",
      type: "datetime",
      group: "meta",
      description: "Συμπληρώστε μόνο όταν το περιεχόμενο αλλάζει ουσιαστικά (όχι για διόρθωση τυπογραφικών).",
    }),
    defineField({
      name: "featured",
      title: "Προβεβλημένο",
      type: "boolean",
      group: "meta",
      initialValue: false,
      description: "Εμφανίζεται ως κεντρικό άρθρο στη σελίδα άρθρων.",
    }),
    languageField("meta"),
    defineField({ name: "isSample", title: "Περιεχόμενο δείγματος", type: "boolean", group: "meta", initialValue: false, description: SAMPLE_FIELD_DESCRIPTION }),
    defineField({ name: "seo", title: "SEO", type: "seo", group: "seo" }),
  ],
  orderings: [
    { title: "Νεότερα πρώτα", name: "publishedDesc", by: [{ field: "publishedAt", direction: "desc" }] },
  ],
  preview: {
    select: { title: "title", media: "mainImage", date: "publishedAt", category: "category.title", sample: "isSample", language: "language" },
    prepare: ({ title, media, date, category, sample, language }) => ({
      title: `${sample ? "[ΔΕΙΓΜΑ] " : ""}${language === "en" ? "[EN] " : ""}${title ?? "Χωρίς τίτλο"}`,
      subtitle: [category, date ? new Date(date).toLocaleDateString("el-GR") : "Χωρίς ημερομηνία"].filter(Boolean).join(" · "),
      media,
    }),
  },
});
