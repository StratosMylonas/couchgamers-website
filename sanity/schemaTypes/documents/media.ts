import { defineField, defineType } from "sanity";
import { CalendarIcon } from "@sanity/icons/Calendar";
import { PlayIcon } from "@sanity/icons/Play";
import { SAMPLE_FIELD_DESCRIPTION, VIDEO_CATEGORY_OPTIONS, VIDEO_PLATFORM_OPTIONS } from "../constants";

export const video = defineType({
  name: "video",
  title: "Video",
  type: "document",
  icon: PlayIcon,
  fields: [
    defineField({ name: "title", title: "Τίτλος", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "platform",
      title: "Πλατφόρμα",
      type: "string",
      options: { list: VIDEO_PLATFORM_OPTIONS, layout: "radio" },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "url",
      title: "URL πρωτότυπου video",
      type: "url",
      description:
        "Ο σύνδεσμος του video στην πλατφόρμα (π.χ. https://www.youtube.com/watch?v=… ή https://www.tiktok.com/@couchgamers/video/…). Αν αναγνωριστεί, ο επισκέπτης μπορεί να το δει στη σελίδα με ένα κλικ.",
      validation: (rule) => rule.required().uri({ scheme: ["https"] }),
    }),
    defineField({
      name: "thumbnail",
      title: "Thumbnail",
      type: "accessibleImage",
      description: "Συνιστάται. Για YouTube, αν μείνει κενό, χρησιμοποιείται το επίσημο thumbnail.",
    }),
    defineField({ name: "description", title: "Περιγραφή", type: "text", rows: 3 }),
    defineField({ name: "category", title: "Κατηγορία", type: "string", options: { list: VIDEO_CATEGORY_OPTIONS } }),
    defineField({ name: "publishedAt", title: "Ημερομηνία δημοσίευσης", type: "datetime", validation: (rule) => rule.required() }),
    defineField({ name: "featured", title: "Προβεβλημένο", type: "boolean", initialValue: false }),
    defineField({ name: "isSample", title: "Περιεχόμενο δείγματος", type: "boolean", initialValue: false, description: SAMPLE_FIELD_DESCRIPTION }),
  ],
  orderings: [{ title: "Νεότερα πρώτα", name: "publishedDesc", by: [{ field: "publishedAt", direction: "desc" }] }],
  preview: {
    select: { title: "title", platform: "platform", media: "thumbnail", sample: "isSample" },
    prepare: ({ title, platform, media, sample }) => ({
      title: `${sample ? "[ΔΕΙΓΜΑ] " : ""}${title}`,
      subtitle: platform,
      media,
    }),
  },
});

export const livestream = defineType({
  name: "livestream",
  title: "Livestream",
  type: "document",
  icon: CalendarIcon,
  fields: [
    defineField({ name: "title", title: "Τίτλος", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "game", title: "Παιχνίδι", type: "string" }),
    defineField({ name: "description", title: "Περιγραφή", type: "text", rows: 3 }),
    defineField({
      name: "scheduledAt",
      title: "Ημερομηνία & ώρα",
      type: "datetime",
      description: "Ώρα Ελλάδας. Τα streams με μελλοντική ημερομηνία εμφανίζονται στο πρόγραμμα.",
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "durationMinutes", title: "Εκτιμώμενη διάρκεια (λεπτά)", type: "number", validation: (rule) => rule.min(0) }),
    defineField({
      name: "twitchUrl",
      title: "Twitch URL",
      type: "url",
      initialValue: "https://www.twitch.tv/couchgamersgr",
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "vodUrl", title: "URL VOD (μετά το stream)", type: "url" }),
    defineField({ name: "thumbnail", title: "Thumbnail", type: "accessibleImage" }),
    defineField({
      name: "status",
      title: "Κατάσταση",
      type: "string",
      initialValue: "scheduled",
      description:
        "Η ένδειξη LIVE στο site έρχεται αποκλειστικά από το Twitch API — αυτό το πεδίο αφορά μόνο το πρόγραμμα.",
      options: {
        list: [
          { title: "Προγραμματισμένο", value: "scheduled" },
          { title: "Ολοκληρώθηκε", value: "completed" },
          { title: "Ακυρώθηκε", value: "cancelled" },
        ],
        layout: "radio",
      },
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "isSample", title: "Περιεχόμενο δείγματος", type: "boolean", initialValue: false, description: SAMPLE_FIELD_DESCRIPTION }),
  ],
  orderings: [{ title: "Ημερομηνία", name: "scheduledAsc", by: [{ field: "scheduledAt", direction: "asc" }] }],
  preview: {
    select: { title: "title", date: "scheduledAt", status: "status", media: "thumbnail" },
    prepare: ({ title, date, status, media }) => ({
      title,
      subtitle: `${date ? new Date(date).toLocaleString("el-GR", { timeZone: "Europe/Athens" }) : ""} · ${status}`,
      media,
    }),
  },
});
