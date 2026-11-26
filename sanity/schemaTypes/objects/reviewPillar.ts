import { defineField } from "sanity";
import {
  NOT_APPLICABLE_NOTE,
  SCORE_OPTIONS,
  formatCategoryScore,
  validatePillar,
  type PillarDefinition,
  type PillarScoreInput,
} from "@/lib/reviews/framework";

const SCORE_LIST = SCORE_OPTIONS.map((value) => ({ title: formatCategoryScore(value), value }));

/** Score (and, where allowed, N/A) for one of the six fixed categories. Weight and N/A rules come from the framework. */
export function pillarField(def: PillarDefinition) {
  return defineField({
    name: def.key,
    title: `${def.title} — ${def.weight}%`,
    type: "object",
    description: `${def.englishTitle}. Κριτήρια: ${def.criteria.join(", ")}.`,
    validation: (rule) => rule.custom((value) => validatePillar(def.key, value as PillarScoreInput | undefined)),
    fields: [
      defineField({
        name: "score",
        title: "Βαθμολογία (0–10)",
        type: "number",
        description: "Σε βήματα του 0,5.",
        options: { list: SCORE_LIST },
        hidden: ({ parent }) => Boolean((parent as PillarScoreInput | undefined)?.notApplicable),
      }),
      ...(def.allowNotApplicable
        ? [
            defineField({
              name: "notApplicable",
              title: "N/A: δεν εφαρμόζεται σε αυτό το παιχνίδι",
              type: "boolean",
              initialValue: false,
              description: NOT_APPLICABLE_NOTE,
            }),
          ]
        : []),
    ],
  });
}
