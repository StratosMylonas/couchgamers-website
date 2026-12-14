import { defineField, defineType } from "sanity";
import { LockIcon } from "@sanity/icons/Lock";
import { languageField } from "../constants";

export const LEGAL_SLUGS = [
  { title: "Πολιτική απορρήτου", value: "privacy-policy" },
  { title: "Πολιτική cookies", value: "cookie-policy" },
  { title: "Όροι χρήσης", value: "terms" },
];

export const legalPage = defineType({
  name: "legalPage",
  title: "Νομική σελίδα",
  type: "document",
  icon: LockIcon,
  fields: [
    defineField({ name: "title", title: "Τίτλος", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "pageKey",
      title: "Σελίδα",
      type: "string",
      options: { list: LEGAL_SLUGS, layout: "radio" },
      validation: (rule) => rule.required(),
    }),
    languageField(),
    defineField({ name: "summary", title: "Σύνοψη", type: "text", rows: 2 }),
    defineField({ name: "body", title: "Κείμενο", type: "blockContent", validation: (rule) => rule.required() }),
    defineField({ name: "updatedAt", title: "Τελευταία ενημέρωση", type: "date", validation: (rule) => rule.required() }),
    defineField({
      name: "requiresLegalReview",
      title: "Χρειάζεται νομικό έλεγχο",
      type: "boolean",
      initialValue: true,
      description: "Όσο είναι ενεργό, εμφανίζεται σημείωση ότι το κείμενο δεν έχει ελεγχθεί από νομικό.",
    }),
  ],
  preview: {
    select: { title: "title", key: "pageKey", language: "language" },
    prepare: ({ title, key, language }) => ({ title, subtitle: `${key} · ${language === "en" ? "English" : "Ελληνικά"}` }),
  },
});
