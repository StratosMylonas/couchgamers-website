import { Badge, Box, Card, Flex, Stack, Text } from "@sanity/ui";
import { PILLAR_BY_KEY, evaluateScores, formatCategoryScore, formatFinalScore, type PillarScoresInput } from "@/lib/reviews/framework";

/** Live, read-only result of the framework formula. There is no manual override. */
export function ReviewScorePanel({ value, title = "Τελική βαθμολογία (αυτόματη)" }: { value: PillarScoresInput | undefined; title?: string }) {
  const result = evaluateScores(value);
  const complete = result.status === "complete";

  return (
    <Card padding={4} radius={2} border tone={complete ? "positive" : "caution"}>
      <Stack gap={4}>
        <Flex align="center" justify="space-between" gap={3}>
          <Stack gap={2}>
            <Text size={1} weight="semibold">
              {title}
            </Text>
            <Text size={1} muted>
              {complete
                ? `Σταθμισμένος μέσος όρος ${result.exact.toFixed(2).replace(".", ",")}, στρογγυλοποιημένος στο 0,5· οι N/A εξαιρούνται.`
                : result.invalid.length
                  ? `Μη έγκυρες τιμές: ${result.invalid.map((k) => PILLAR_BY_KEY[k].title).join(", ")}`
                  : `Λείπουν: ${result.missing.map((k) => PILLAR_BY_KEY[k].title).join(", ")}`}
            </Text>
          </Stack>
          <Text size={4} weight="bold">
            {complete ? `${formatFinalScore(result.final)}/10` : "—"}
          </Text>
        </Flex>
        <Stack gap={2}>
          {result.breakdown.map((row) => (
            <Flex key={row.key} align="center" gap={3}>
              <Box flex={1}>
                <Text size={1}>
                  {row.title} <span style={{ opacity: 0.6 }}>· {row.weight}%</span>
                </Text>
              </Box>
              {row.notApplicable ? (
                <Badge tone="default">N/A</Badge>
              ) : row.score === null ? (
                <Badge tone="caution">χωρίς βαθμό</Badge>
              ) : (
                <Text size={1} weight="semibold">
                  {formatCategoryScore(row.score)}
                  {complete ? <span style={{ opacity: 0.6, fontWeight: 400 }}> · βάρος {String(row.effectiveWeight).replace(".", ",")}%</span> : null}
                </Text>
              )}
            </Flex>
          ))}
        </Stack>
      </Stack>
    </Card>
  );
}
