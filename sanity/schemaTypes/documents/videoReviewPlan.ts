import { defineField, defineType } from "sanity";
import { ClipboardIcon } from "@sanity/icons/Clipboard";
import { REVIEW_SECTIONS } from "@/lib/reviews/framework";
import { LinkedReviewScoresInput } from "../../components/LinkedReviewScoresInput";

const list = (name: string, title: string, description?: string) =>
  defineField({ name, title, type: "array", of: [{ type: "string" }], description });

export const VIDEO_PLAN_STATUS_OPTIONS = [
  { title: "Ιδέα", value: "idea" },
  { title: "Σχεδιασμός", value: "planning" },
  { title: "Γύρισμα", value: "recording" },
  { title: "Μοντάζ", value: "editing" },
  { title: "Δημοσιεύτηκε", value: "published" },
];

/**
 * Production guide for a video review. Same nine sections as the written review, but
 * managed separately. It is a checklist, not a script, and is never shown on the website.
 */
export const videoReviewPlan = defineType({
  name: "videoReviewPlan",
  title: "Video review plan",
  type: "document",
  icon: ClipboardIcon,
  description:
    "Εσωτερικό εργαλείο παραγωγής· δεν εμφανίζεται στο site. Αν το dataset είναι public, τα δημοσιευμένα plans διαβάζονται μέσω του Sanity API: κράτα ως draft ό,τι είναι υπό embargo.",
  fields: [
    defineField({ name: "title", title: "Τίτλος video", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "review",
      title: "Γραπτό review",
      type: "reference",
      to: [{ type: "review" }],
      description: "Οι βαθμολογίες ορίζονται μόνο στο review και εμφανίζονται εδώ, ώστε video και κείμενο να λένε τα ίδια.",
      components: { input: LinkedReviewScoresInput },
    }),
    defineField({ name: "status", title: "Κατάσταση", type: "string", initialValue: "idea", options: { list: VIDEO_PLAN_STATUS_OPTIONS, layout: "radio", direction: "horizontal" } }),
    defineField({ name: "targetLength", title: "Στόχος διάρκειας", type: "string", initialValue: "8–12 λεπτά", description: "Ενδεικτικό. Κάθε ενότητα παίρνει όσο χρόνο χρειάζεται το συγκεκριμένο παιχνίδι." }),
    defineField({
      name: "sections",
      title: "Ενότητες",
      type: "object",
      description: "Ίδια σειρά με το γραπτό review. Συμπλήρωσε μόνο ό,τι βοηθάει στο γύρισμα: δεν είναι σενάριο για ανάγνωση.",
      fields: REVIEW_SECTIONS.map((section, i) =>
        defineField({
          name: section.key,
          title: `${i + 1}. ${section.video}`,
          type: "object",
          description: section.videoGuide,
          options: { collapsible: true, collapsed: i > 0 },
          fields: [
            list("talkingPoints", "Βασικά σημεία", "Τι θέλουμε να πούμε, σε λίγες λέξεις το καθένα."),
            list("examples", "Παραδείγματα για να δείξουμε", "Συγκεκριμένες στιγμές, μηχανισμοί, σκηνές."),
            list("footage", "Gameplay footage", "Ποια πλάνα χρειάζονται (επίπεδο, timestamp από το recording)."),
            list("visuals", "Screenshots / γραφικά (προαιρετικό)", "Π.χ. σύγκριση, γράφημα FPS, κάρτα βαθμολογίας."),
            defineField({ name: "duration", title: "Περίπου διάρκεια (λεπτά)", type: "number", validation: (rule) => rule.min(0).max(30) }),
            defineField({ name: "spoilers", title: "Περιέχει spoilers", type: "boolean", initialValue: false, description: "Αν ναι, προειδοποίηση στην αρχή της ενότητας και στο chapter του YouTube." }),
            defineField({ name: "notes", title: "Σημειώσεις", type: "text", rows: 3 }),
          ],
        }),
      ),
    }),
    defineField({
      name: "checklist",
      title: "Checklist πριν τη δημοσίευση",
      type: "array",
      of: [{ type: "string" }],
      options: {
        list: [
          { title: "Ίδιες βαθμολογίες και ετυμηγορία με το γραπτό review", value: "scores-match" },
          { title: "Αναφέρεται η πλατφόρμα δοκιμής και το build", value: "platform-build" },
          { title: "Σημειωμένα spoilers (ή κανένα)", value: "spoilers" },
          { title: "Κάρτα τελικής βαθμολογίας με breakdown", value: "score-card" },
          { title: "YouTube chapters για τις 9 ενότητες", value: "chapters" },
          { title: "Σύνδεσμος του video στο γραπτό review", value: "linked" },
          { title: "Αναφορά στο πώς αποκτήσαμε το παιχνίδι", value: "disclosure" },
        ],
      },
    }),
  ],
  preview: {
    select: { title: "title", status: "status", game: "review.gameTitle" },
    prepare: ({ title, status, game }) => ({
      title: title ?? "Χωρίς τίτλο",
      subtitle: [game, VIDEO_PLAN_STATUS_OPTIONS.find((o) => o.value === status)?.title].filter(Boolean).join(" · "),
    }),
  },
});
