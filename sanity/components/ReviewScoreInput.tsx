import { Stack } from "@sanity/ui";
import type { ObjectInputProps } from "sanity";
import type { PillarScoresInput } from "@/lib/reviews/framework";
import { ReviewScorePanel } from "./ReviewScorePanel";

/** The six pillars with the calculated final score above them, updating as scores change. */
export function ReviewScoreInput(props: ObjectInputProps) {
  return (
    <Stack gap={5}>
      <ReviewScorePanel value={props.value as PillarScoresInput | undefined} />
      {props.renderDefault(props)}
    </Stack>
  );
}
