import { useEffect, useState } from "react";
import { Card, Stack, Text } from "@sanity/ui";
import { useClient, useFormValue, type ReferenceInputProps } from "sanity";
import { PILLAR_KEYS, type PillarScoresInput } from "@/lib/reviews/framework";
import { apiVersion } from "../env";
import { ReviewScorePanel } from "./ReviewScorePanel";

const PILLAR_PROJECTION = PILLAR_KEYS.map((k) => `"${k}": pillars.${k}{score, notApplicable}`).join(", ");
const QUERY = `*[_id in [$id, "drafts." + $id]] | order(_updatedAt desc)[0]{ gameTitle, "pillars": { ${PILLAR_PROJECTION} } }`;

interface LinkedReview {
  gameTitle?: string;
  pillars?: PillarScoresInput;
}

/**
 * Reference to the written review, plus its scores (read-only). The video plan never
 * stores its own scores, so the video and the article always share the same numbers.
 */
export function LinkedReviewScoresInput(props: ReferenceInputProps) {
  const client = useClient({ apiVersion });
  const ref = useFormValue(["review", "_ref"]) as string | undefined;
  const [review, setReview] = useState<{ ref: string; data: LinkedReview | null } | null>(null);

  useEffect(() => {
    if (!ref) return;
    let cancelled = false;
    client
      .fetch<LinkedReview | null>(QUERY, { id: ref.replace(/^drafts\./, "") })
      .then((data) => !cancelled && setReview({ ref, data }))
      .catch(() => !cancelled && setReview({ ref, data: null }));
    return () => {
      cancelled = true;
    };
  }, [client, ref]);

  const current = ref && review?.ref === ref ? review.data : undefined;

  return (
    <Stack gap={3}>
      {props.renderDefault(props)}
      {!ref ? (
        <Card padding={3} radius={2} tone="transparent" border>
          <Text size={1} muted>
            Σύνδεσε το γραπτό review για να εμφανιστούν εδώ οι ίδιες βαθμολογίες. Οι βαθμολογίες ορίζονται μόνο στο review.
          </Text>
        </Card>
      ) : current === undefined ? (
        <Text size={1} muted>
          Φόρτωση βαθμολογιών…
        </Text>
      ) : (
        <ReviewScorePanel value={current?.pillars} title={`Βαθμολογίες του review${current?.gameTitle ? ` · ${current.gameTitle}` : ""}`} />
      )}
    </Stack>
  );
}
