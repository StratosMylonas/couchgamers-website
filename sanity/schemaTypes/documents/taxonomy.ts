import { defineArrayMember, defineField, defineType } from "sanity";
import { FolderIcon } from "@sanity/icons/Folder";
import { TagIcon } from "@sanity/icons/Tag";
import { UserIcon } from "@sanity/icons/User";
import { slugify } from "@/lib/slugify";

const slugField = (source = "title") =>
  defineField({
    name: "slug",
    title: "Slug (URL)",
    type: "slug",
    options: { source, maxLength: 64, slugify: (input: string) => slugify(input, 64) },
    validation: (rule) => rule.required(),
  });

export const author = defineType({
  name: "author",
  title: "Συντάκτης",
  type: "document",
  icon: UserIcon,
  fields: [
    defineField({ name: "name", title: "Όνομα", type: "string", validation: (rule) => rule.required() }),
    slugField("name"),
    defineField({ name: "role", title: "Ρόλος", type: "string", description: "π.χ. Co-founder, Creator & Editor" }),
    defineField({ name: "image", title: "Φωτογραφία", type: "accessibleImage" }),
    defineField({
      name: "shortBio",
      title: "Σύντομο βιογραφικό",
      type: "text",
      rows: 3,
      description: "Εμφανίζεται κάτω από κάθε άρθρο και στη σελίδα «Η ομάδα».",
      validation: (rule) => rule.max(320),
    }),
    defineField({ name: "bio", title: "Πλήρες βιογραφικό", type: "blockContent" }),
    defineField({
      name: "en",
      title: "English version",
      description: "Προαιρετικό, για την αγγλική έκδοση (/en).",
      type: "object",
      options: { collapsible: true, collapsed: true },
      fields: [
        defineField({ name: "name", title: "Name", type: "string", description: "e.g. Stratos" }),
        defineField({ name: "role", title: "Role", type: "string" }),
        defineField({ name: "shortBio", title: "Short bio", type: "text", rows: 3, validation: (rule) => rule.max(320) }),
      ],
    }),
    defineField({ name: "socials", title: "Social links", type: "array", of: [defineArrayMember({ type: "socialLink" })] }),
  ],
  preview: { select: { title: "name", subtitle: "role", media: "image" } },
});

export const category = defineType({
  name: "category",
  title: "Κατηγορία",
  type: "document",
  icon: FolderIcon,
  fields: [
    defineField({ name: "title", title: "Όνομα", type: "string", validation: (rule) => rule.required() }),
    slugField(),
    defineField({
      name: "description",
      title: "Περιγραφή",
      type: "text",
      rows: 3,
      description: "Εμφανίζεται στη σελίδα της κατηγορίας και ως meta description. Γράψτε 1–2 χρήσιμες προτάσεις.",
    }),
    defineField({ name: "order", title: "Σειρά εμφάνισης", type: "number", initialValue: 10 }),
  ],
  orderings: [{ title: "Σειρά", name: "order", by: [{ field: "order", direction: "asc" }] }],
});

export const tag = defineType({
  name: "tag",
  title: "Tag",
  type: "document",
  icon: TagIcon,
  fields: [
    defineField({ name: "title", title: "Όνομα", type: "string", validation: (rule) => rule.required() }),
    slugField(),
  ],
});
