import { defineArrayMember, defineField, defineType } from "sanity";
import { ChartUpwardIcon } from "@sanity/icons/ChartUpward";
import { CogIcon } from "@sanity/icons/Cog";
import { DocumentPdfIcon } from "@sanity/icons/DocumentPdf";
import { HomeIcon } from "@sanity/icons/Home";
import { LinkIcon } from "@sanity/icons/Link";
import { UsersIcon } from "@sanity/icons/Users";
import { SOCIAL_PLATFORM_OPTIONS } from "./constants";

const EN_DESCRIPTION =
  "Προαιρετικό. Κείμενα για την αγγλική έκδοση (/en). Όσα μείνουν κενά εμφανίζουν το προεπιλεγμένο αγγλικό κείμενο του site ή, αν δεν υπάρχει, το ελληνικό.";

/** Optional English copy of a singleton, edited in its own "English" tab. */
const englishFields = (fields: ReturnType<typeof defineField>[], group?: string) =>
  defineField({
    name: "en",
    title: "English version",
    type: "object",
    group,
    description: EN_DESCRIPTION,
    options: group ? { collapsible: false } : { collapsible: true, collapsed: true },
    fields,
  });

const ENGLISH_GROUP = { name: "english", title: "English" };

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Ρυθμίσεις site",
  type: "document",
  icon: CogIcon,
  fields: [
    defineField({ name: "siteName", title: "Όνομα", type: "string", initialValue: "CouchGamersGR", validation: (rule) => rule.required() }),
    defineField({ name: "tagline", title: "Tagline", type: "string", validation: (rule) => rule.required().max(80) }),
    defineField({
      name: "description",
      title: "Προεπιλεγμένη περιγραφή (SEO)",
      type: "text",
      rows: 3,
      validation: (rule) => rule.required().max(170),
    }),
    defineField({ name: "contactEmail", title: "Email επικοινωνίας", type: "string", validation: (rule) => rule.required().email() }),
    defineField({ name: "businessEmail", title: "Email συνεργασιών", type: "string", validation: (rule) => rule.required().email() }),
    defineField({
      name: "twitchChannel",
      title: "Twitch κανάλι (login)",
      type: "string",
      initialValue: "couchgamersgr",
      description: "Μόνο το όνομα του καναλιού, π.χ. couchgamersgr.",
      validation: (rule) => rule.required().regex(/^[a-zA-Z0-9_]{3,25}$/, { name: "Twitch login" }),
    }),
    defineField({
      name: "announcement",
      title: "Ανακοίνωση (μπάρα στην κορυφή)",
      type: "object",
      fields: [
        defineField({ name: "text", title: "Κείμενο", type: "string" }),
        defineField({ name: "href", title: "Σύνδεσμος", type: "string" }),
      ],
    }),
    englishFields([
      defineField({ name: "tagline", title: "Tagline", type: "string", validation: (rule) => rule.max(80) }),
      defineField({ name: "description", title: "Default description (SEO)", type: "text", rows: 3, validation: (rule) => rule.max(170) }),
      defineField({
        name: "announcement",
        title: "Announcement bar",
        description: "Shown on English pages instead of the Greek bar. Leave empty to show the Greek one.",
        type: "object",
        fields: [
          defineField({ name: "text", title: "Text", type: "string" }),
          defineField({ name: "href", title: "Link", type: "string" }),
        ],
      }),
    ]),
  ],
  preview: { prepare: () => ({ title: "Ρυθμίσεις site" }) },
});

export const socialSettings = defineType({
  name: "socialSettings",
  title: "Social links",
  type: "document",
  icon: LinkIcon,
  fields: [
    defineField({
      name: "links",
      title: "Επίσημοι λογαριασμοί",
      description: "Η σειρά εδώ είναι η σειρά εμφάνισης σε header, footer και σελίδες.",
      type: "array",
      of: [defineArrayMember({ type: "socialLink" })],
      validation: (rule) => rule.required().min(1),
    }),
    defineField({ name: "discordInvite", title: "Discord invite URL", type: "url" }),
  ],
  preview: { prepare: () => ({ title: "Social links" }) },
});

export const homePage = defineType({
  name: "homePage",
  title: "Αρχική σελίδα",
  type: "document",
  icon: HomeIcon,
  groups: [
    { name: "hero", title: "Hero", default: true },
    { name: "featured", title: "Προβολή περιεχομένου" },
    { name: "sections", title: "Ενότητες" },
    ENGLISH_GROUP,
  ],
  fields: [
    defineField({ name: "heroKicker", title: "Μικρός τίτλος", type: "string", group: "hero" }),
    defineField({ name: "heroTitle", title: "Κεντρικός τίτλος", type: "string", group: "hero", validation: (rule) => rule.required().max(110) }),
    defineField({ name: "heroText", title: "Κείμενο", type: "text", rows: 3, group: "hero", validation: (rule) => rule.max(280) }),
    defineField({
      name: "heroImage",
      title: "Εικόνα hero",
      type: "accessibleImage",
      group: "hero",
      description: "Προαιρετικό. Αν μείνει κενό χρησιμοποιείται η εικονογράφηση του logo.",
    }),
    defineField({ name: "primaryCta", title: "Κύριο κουμπί", type: "ctaLink", group: "hero" }),
    defineField({ name: "secondaryCta", title: "Δεύτερο κουμπί", type: "ctaLink", group: "hero" }),
    defineField({
      name: "featuredArticles",
      title: "Προβεβλημένα άρθρα",
      description: "Το πρώτο εμφανίζεται μεγάλο. Αν μείνει κενό, εμφανίζονται τα πιο πρόσφατα.",
      type: "array",
      group: "featured",
      of: [defineArrayMember({ type: "reference", to: [{ type: "article" }, { type: "review" }] })],
      validation: (rule) => rule.max(5).unique(),
    }),
    defineField({
      name: "featuredReviews",
      title: "Reviews στην αρχική",
      type: "array",
      group: "featured",
      of: [defineArrayMember({ type: "reference", to: [{ type: "review" }] })],
      validation: (rule) => rule.max(4).unique(),
    }),
    defineField({
      name: "featuredVideos",
      title: "Videos στην αρχική",
      type: "array",
      group: "featured",
      of: [defineArrayMember({ type: "reference", to: [{ type: "video" }] })],
      validation: (rule) => rule.max(8).unique(),
    }),
    defineField({ name: "aboutTitle", title: "Τίτλος ενότητας «Ποιοι είμαστε»", type: "string", group: "sections" }),
    defineField({ name: "aboutText", title: "Κείμενο ενότητας «Ποιοι είμαστε»", type: "text", rows: 4, group: "sections" }),
    defineField({ name: "partnershipTitle", title: "Τίτλος ενότητας συνεργασιών", type: "string", group: "sections" }),
    defineField({ name: "partnershipText", title: "Κείμενο ενότητας συνεργασιών", type: "text", rows: 3, group: "sections" }),
    englishFields([
      defineField({ name: "heroKicker", title: "Hero kicker", type: "string" }),
      defineField({ name: "heroTitle", title: "Hero title", type: "string", validation: (rule) => rule.max(110) }),
      defineField({ name: "heroText", title: "Hero text", type: "text", rows: 3, validation: (rule) => rule.max(280) }),
      defineField({ name: "primaryCta", title: "Primary button", type: "ctaLink", description: "Use English URLs where they exist, e.g. /en/about." }),
      defineField({ name: "secondaryCta", title: "Secondary button", type: "ctaLink" }),
      defineField({ name: "aboutTitle", title: "“Who we are” title", type: "string" }),
      defineField({ name: "aboutText", title: "“Who we are” text", type: "text", rows: 4 }),
      defineField({ name: "partnershipTitle", title: "Partnerships title", type: "string" }),
      defineField({ name: "partnershipText", title: "Partnerships text", type: "text", rows: 3 }),
    ], "english"),
  ],
  preview: { prepare: () => ({ title: "Αρχική σελίδα" }) },
});

export const aboutPage = defineType({
  name: "aboutPage",
  title: "Σελίδα «Η ομάδα»",
  type: "document",
  icon: UsersIcon,
  fields: [
    defineField({ name: "title", title: "Τίτλος", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "intro", title: "Εισαγωγή", type: "text", rows: 4, validation: (rule) => rule.required() }),
    defineField({ name: "heroImage", title: "Κεντρική φωτογραφία", type: "accessibleImage" }),
    defineField({ name: "story", title: "Η ιστορία μας", type: "blockContent" }),
    defineField({
      name: "creators",
      title: "Creators",
      type: "array",
      of: [defineArrayMember({ type: "reference", to: [{ type: "author" }] })],
      validation: (rule) => rule.unique(),
    }),
    defineField({ name: "philosophy", title: "Φιλοσοφία", type: "array", of: [defineArrayMember({ type: "pillar" })] }),
    defineField({ name: "contentCategories", title: "Τι περιεχόμενο κάνουμε", type: "array", of: [defineArrayMember({ type: "pillar" })] }),
    defineField({
      name: "achievements",
      title: "Διακρίσεις & ορόσημα",
      description: "Μόνο πραγματικά, επαληθεύσιμα γεγονότα.",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "title", title: "Τίτλος", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "description", title: "Περιγραφή", type: "string" }),
            defineField({ name: "year", title: "Έτος", type: "string" }),
          ],
          preview: { select: { title: "title", subtitle: "year" } },
        }),
      ],
    }),
    defineField({ name: "gallery", title: "Φωτογραφίες", type: "array", of: [defineArrayMember({ type: "accessibleImage" })] }),
    englishFields([
      defineField({ name: "title", title: "Title", type: "string" }),
      defineField({ name: "intro", title: "Intro", type: "text", rows: 4 }),
      defineField({ name: "story", title: "Our story", type: "blockContent" }),
      defineField({ name: "philosophy", title: "Philosophy", type: "array", of: [defineArrayMember({ type: "pillar" })] }),
      defineField({ name: "contentCategories", title: "What we make", type: "array", of: [defineArrayMember({ type: "pillar" })] }),
      defineField({
        name: "achievements",
        title: "Milestones",
        description: "Real, verifiable facts only.",
        type: "array",
        of: [
          defineArrayMember({
            type: "object",
            fields: [
              defineField({ name: "title", title: "Title", type: "string", validation: (rule) => rule.required() }),
              defineField({ name: "description", title: "Description", type: "string" }),
              defineField({ name: "year", title: "Year", type: "string" }),
            ],
            preview: { select: { title: "title", subtitle: "year" } },
          }),
        ],
      }),
    ]),
  ],
  preview: { prepare: () => ({ title: "Σελίδα «Η ομάδα»" }) },
});

export const partnershipsPage = defineType({
  name: "partnershipsPage",
  title: "Σελίδα συνεργασιών",
  type: "document",
  icon: UsersIcon,
  fields: [
    defineField({ name: "title", title: "Τίτλος", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "intro", title: "Εισαγωγή", type: "text", rows: 4, validation: (rule) => rule.required() }),
    defineField({ name: "heroImage", title: "Φωτογραφία", type: "accessibleImage" }),
    defineField({ name: "audienceSummary", title: "Περιγραφή κοινού", type: "text", rows: 3 }),
    defineField({
      name: "audience",
      title: "Στοιχεία κοινού",
      description: "π.χ. «Χώρα: Ελλάδα», «25–34: 40%». Ενημερώστε από τα analytics των πλατφορμών.",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "label", title: "Ετικέτα", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "value", title: "Τιμή", type: "string", validation: (rule) => rule.required() }),
          ],
          preview: { select: { title: "label", subtitle: "value" } },
        }),
      ],
    }),
    defineField({ name: "capabilities", title: "Δυνατότητες περιεχομένου", type: "array", of: [defineArrayMember({ type: "pillar" })] }),
    defineField({ name: "formats", title: "Μορφές συνεργασίας", type: "array", of: [defineArrayMember({ type: "pillar" })] }),
    defineField({
      name: "campaigns",
      title: "Ενδεικτικές καμπάνιες",
      description: "Μόνο πραγματικές συνεργασίες, με την άδεια του συνεργάτη όπου χρειάζεται.",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "title", title: "Τίτλος", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "brand", title: "Brand", type: "string" }),
            defineField({ name: "description", title: "Περιγραφή", type: "text", rows: 3 }),
            defineField({ name: "image", title: "Εικόνα", type: "accessibleImage" }),
            defineField({ name: "url", title: "Σύνδεσμος", type: "url" }),
          ],
          preview: { select: { title: "title", subtitle: "brand", media: "image" } },
        }),
      ],
    }),
    defineField({
      name: "showRates",
      title: "Εμφάνιση σημείωσης τιμών",
      type: "boolean",
      initialValue: false,
      description: "Οι εμπορικές τιμές δεν εμφανίζονται ποτέ αυτόματα. Ενεργοποιήστε μόνο για να δείξετε τη σημείωση παρακάτω.",
    }),
    defineField({ name: "ratesNote", title: "Σημείωση τιμών", type: "text", rows: 2, hidden: ({ parent }) => !parent?.showRates }),
    englishFields([
      defineField({ name: "title", title: "Title", type: "string" }),
      defineField({ name: "intro", title: "Intro", type: "text", rows: 4 }),
      defineField({ name: "audienceSummary", title: "Audience summary", type: "text", rows: 3 }),
      defineField({
        name: "audience",
        title: "Audience facts",
        description: "Same facts as the Greek list, in English. Update from platform analytics.",
        type: "array",
        of: [
          defineArrayMember({
            type: "object",
            fields: [
              defineField({ name: "label", title: "Label", type: "string", validation: (rule) => rule.required() }),
              defineField({ name: "value", title: "Value", type: "string", validation: (rule) => rule.required() }),
            ],
            preview: { select: { title: "label", subtitle: "value" } },
          }),
        ],
      }),
      defineField({ name: "capabilities", title: "Content capabilities", type: "array", of: [defineArrayMember({ type: "pillar" })] }),
      defineField({ name: "formats", title: "Partnership formats", type: "array", of: [defineArrayMember({ type: "pillar" })] }),
      defineField({
        name: "ratesNote",
        title: "Rates note",
        description: "Shown only when “Εμφάνιση σημείωσης τιμών” is on.",
        type: "text",
        rows: 2,
      }),
    ]),
  ],
  preview: { prepare: () => ({ title: "Σελίδα συνεργασιών" }) },
});

export const partnershipStats = defineType({
  name: "partnershipStats",
  title: "Στατιστικά συνεργασιών",
  type: "document",
  icon: ChartUpwardIcon,
  fields: [
    defineField({
      name: "stats",
      title: "Στατιστικά",
      description: "Ενημερώνετε τακτικά από τα επίσημα analytics κάθε πλατφόρμας. Δεν υπάρχουν αριθμοί γραμμένοι στον κώδικα.",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "value", title: "Τιμή", type: "string", description: "π.χ. 6.800+", validation: (rule) => rule.required() }),
            defineField({ name: "label", title: "Ετικέτα", type: "string", description: "π.χ. Followers στο Facebook", validation: (rule) => rule.required() }),
            defineField({ name: "platform", title: "Πλατφόρμα", type: "string", options: { list: SOCIAL_PLATFORM_OPTIONS } }),
            defineField({ name: "note", title: "Σημείωση", type: "string" }),
            defineField({ name: "labelEn", title: "Label (English)", type: "string", description: "Προαιρετικό, για το /en. π.χ. Facebook followers" }),
            defineField({ name: "noteEn", title: "Note (English)", type: "string" }),
          ],
          preview: { select: { title: "value", subtitle: "label" } },
        }),
      ],
    }),
    defineField({ name: "source", title: "Πηγή", type: "string", description: "π.χ. «Analytics πλατφορμών»" }),
    defineField({ name: "updatedAt", title: "Ημερομηνία ενημέρωσης", type: "date", validation: (rule) => rule.required() }),
  ],
  preview: { prepare: () => ({ title: "Στατιστικά συνεργασιών" }) },
});

export const mediaKit = defineType({
  name: "mediaKit",
  title: "Media kit",
  type: "document",
  icon: DocumentPdfIcon,
  fields: [
    defineField({
      name: "file",
      title: "Αρχείο PDF",
      type: "file",
      options: { accept: "application/pdf" },
      description: "Ανεβάστε νέο PDF για να αντικαταστήσετε το media kit στο site.",
    }),
    defineField({ name: "updatedAt", title: "Ημερομηνία έκδοσης", type: "date" }),
  ],
  preview: { prepare: () => ({ title: "Media kit" }) },
});

export const SINGLETON_TYPES = [
  "siteSettings",
  "socialSettings",
  "homePage",
  "aboutPage",
  "partnershipsPage",
  "partnershipStats",
  "mediaKit",
] as const;
