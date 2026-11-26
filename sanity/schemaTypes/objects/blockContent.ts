import { defineArrayMember, defineField, defineType } from "sanity";
import { CommentIcon } from "@sanity/icons/Comment";
import { ImagesIcon } from "@sanity/icons/Images";
import { InfoOutlineIcon } from "@sanity/icons/InfoOutline";
import { PlayIcon } from "@sanity/icons/Play";

/**
 * Rich text shared by articles, reviews, legal pages and bios.
 * Custom blocks (image, video, callout, quote, gallery) are reusable content blocks.
 */
export const blockContent = defineType({
  name: "blockContent",
  title: "Περιεχόμενο",
  type: "array",
  of: [
    defineArrayMember({
      type: "block",
      styles: [
        { title: "Κανονικό", value: "normal" },
        { title: "Επικεφαλίδα 2", value: "h2" },
        { title: "Επικεφαλίδα 3", value: "h3" },
        { title: "Επικεφαλίδα 4", value: "h4" },
        { title: "Παράθεση", value: "blockquote" },
      ],
      lists: [
        { title: "Κουκκίδες", value: "bullet" },
        { title: "Αρίθμηση", value: "number" },
      ],
      marks: {
        decorators: [
          { title: "Έντονα", value: "strong" },
          { title: "Πλάγια", value: "em" },
          { title: "Κώδικας", value: "code" },
        ],
        annotations: [
          defineArrayMember({
            name: "link",
            title: "Σύνδεσμος",
            type: "object",
            fields: [
              defineField({
                name: "href",
                title: "URL",
                type: "url",
                validation: (rule) => rule.uri({ allowRelative: true, scheme: ["http", "https", "mailto"] }),
              }),
            ],
          }),
          defineArrayMember({
            name: "internalLink",
            title: "Εσωτερικός σύνδεσμος",
            type: "object",
            fields: [
              defineField({
                name: "reference",
                title: "Περιεχόμενο",
                type: "reference",
                to: [{ type: "article" }, { type: "review" }],
              }),
            ],
          }),
        ],
      },
    }),
    defineArrayMember({ type: "accessibleImage" }),
    defineArrayMember({
      name: "videoEmbed",
      title: "Video",
      type: "object",
      icon: PlayIcon,
      fields: [
        defineField({
          name: "url",
          title: "URL video",
          type: "url",
          description: "YouTube, TikTok, Instagram Reel ή Twitch VOD/Clip.",
          validation: (rule) => rule.required(),
        }),
        defineField({ name: "caption", title: "Λεζάντα", type: "string" }),
      ],
      preview: { select: { title: "url", subtitle: "caption" } },
    }),
    defineArrayMember({
      name: "callout",
      title: "Πλαίσιο",
      type: "object",
      icon: InfoOutlineIcon,
      fields: [
        defineField({
          name: "tone",
          title: "Τύπος",
          type: "string",
          initialValue: "info",
          options: {
            list: [
              { title: "Πληροφορία", value: "info" },
              { title: "Σημείωση σύνταξης", value: "note" },
              { title: "Προειδοποίηση spoiler", value: "spoiler" },
            ],
            layout: "radio",
          },
        }),
        defineField({ name: "title", title: "Τίτλος", type: "string" }),
        defineField({ name: "text", title: "Κείμενο", type: "text", rows: 3, validation: (rule) => rule.required() }),
      ],
      preview: { select: { title: "title", subtitle: "text" } },
    }),
    defineArrayMember({
      name: "pullQuote",
      title: "Pull quote",
      type: "object",
      icon: CommentIcon,
      fields: [
        defineField({ name: "quote", title: "Φράση", type: "text", rows: 2, validation: (rule) => rule.required() }),
        defineField({ name: "attribution", title: "Ποιος το είπε", type: "string" }),
      ],
      preview: { select: { title: "quote", subtitle: "attribution" } },
    }),
    defineArrayMember({
      name: "gallery",
      title: "Gallery",
      type: "object",
      icon: ImagesIcon,
      fields: [
        defineField({
          name: "images",
          title: "Εικόνες",
          type: "array",
          of: [defineArrayMember({ type: "accessibleImage" })],
          validation: (rule) => rule.min(2),
        }),
      ],
      preview: {
        select: { images: "images" },
        prepare: ({ images }) => ({ title: `Gallery (${Array.isArray(images) ? images.length : 0} εικόνες)` }),
      },
    }),
  ],
});
