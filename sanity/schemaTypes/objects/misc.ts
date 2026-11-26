import { defineField, defineType } from "sanity";
import { SOCIAL_PLATFORM_OPTIONS } from "../constants";

export const seo = defineType({
  name: "seo",
  title: "SEO",
  type: "object",
  options: { collapsible: true, collapsed: false },
  fields: [
    defineField({
      name: "title",
      title: "SEO τίτλος",
      type: "string",
      description: "Προαιρετικό. Αν μείνει κενό χρησιμοποιείται ο τίτλος. Ιδανικά έως 60 χαρακτήρες.",
      validation: (rule) => rule.max(70).warning("Οι μηχανές αναζήτησης κόβουν τίτλους μετά τους ~60 χαρακτήρες."),
    }),
    defineField({
      name: "description",
      title: "SEO περιγραφή",
      type: "text",
      rows: 3,
      description: "Προαιρετικό. Αν μείνει κενό χρησιμοποιείται η περίληψη. Ιδανικά 120–160 χαρακτήρες.",
      validation: (rule) => rule.max(170).warning("Ιδανικά έως 160 χαρακτήρες."),
    }),
    defineField({
      name: "focusKeyword",
      title: "Κύρια λέξη-κλειδί",
      type: "string",
      description: "Η φράση που περιγράφει καλύτερα το θέμα, όπως θα την έψαχνε ένας αναγνώστης (π.χ. «ιστορία του Colin McRae Rally»).",
    }),
    defineField({
      name: "secondaryKeywords",
      title: "Δευτερεύουσες λέξεις-κλειδιά",
      type: "array",
      of: [{ type: "string" }],
      options: { layout: "tags" },
      description: "Συνώνυμα και σχετικές φράσεις. Χρησιμοποιήστε τις φυσικά μέσα στο κείμενο — χωρίς keyword stuffing.",
    }),
    defineField({
      name: "socialImage",
      title: "Εικόνα κοινοποίησης (Open Graph)",
      type: "accessibleImage",
      description: "Προαιρετικό. 1200×630. Αν μείνει κενό χρησιμοποιείται η κεντρική εικόνα.",
    }),
    defineField({
      name: "noIndex",
      title: "Απόκρυψη από μηχανές αναζήτησης (noindex)",
      type: "boolean",
      initialValue: false,
      description: "Ενεργοποιήστε μόνο για σελίδες που δεν πρέπει να εμφανίζονται στο Google.",
    }),
  ],
});

export const socialLink = defineType({
  name: "socialLink",
  title: "Social link",
  type: "object",
  fields: [
    defineField({
      name: "platform",
      title: "Πλατφόρμα",
      type: "string",
      options: { list: SOCIAL_PLATFORM_OPTIONS },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "url",
      title: "URL",
      type: "url",
      validation: (rule) => rule.required().uri({ scheme: ["https", "mailto"] }),
    }),
    defineField({ name: "handle", title: "Handle / όνομα λογαριασμού", type: "string" }),
  ],
  preview: { select: { title: "platform", subtitle: "url" } },
});

export const ctaLink = defineType({
  name: "ctaLink",
  title: "Κουμπί",
  type: "object",
  fields: [
    defineField({ name: "label", title: "Κείμενο", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "href",
      title: "Σύνδεσμος",
      type: "string",
      description: "Εσωτερικό path (π.χ. /videos) ή πλήρες URL.",
      validation: (rule) => rule.required(),
    }),
  ],
});

export const pillar = defineType({
  name: "pillar",
  title: "Στοιχείο",
  type: "object",
  fields: [
    defineField({ name: "title", title: "Τίτλος", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "description", title: "Περιγραφή", type: "text", rows: 3 }),
  ],
  preview: { select: { title: "title", subtitle: "description" } },
});
