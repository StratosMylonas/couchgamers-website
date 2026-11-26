import { defineField, defineType } from "sanity";

/** Image with mandatory alt text, used everywhere an image carries meaning. */
export const accessibleImage = defineType({
  name: "accessibleImage",
  title: "Εικόνα",
  type: "image",
  options: { hotspot: true },
  fields: [
    defineField({
      name: "alt",
      title: "Εναλλακτικό κείμενο (alt)",
      type: "string",
      description: "Περιγράψτε τι δείχνει η εικόνα για αναγνώστες οθόνης και για τις μηχανές αναζήτησης.",
      validation: (rule) =>
        rule.custom((alt, context) => {
          const parent = context.parent as { asset?: unknown } | undefined;
          if (parent?.asset && !alt) return "Το alt κείμενο είναι υποχρεωτικό.";
          return true;
        }),
    }),
    defineField({ name: "caption", title: "Λεζάντα", type: "string" }),
    defineField({ name: "credit", title: "Πηγή / Credit", type: "string", description: "π.χ. «Εικόνα: Codemasters»" }),
  ],
});
