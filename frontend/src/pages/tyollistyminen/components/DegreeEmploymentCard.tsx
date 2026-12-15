import { Badge, Card, HStack, Separator, SimpleGrid, Stack, Stat, Text } from "@chakra-ui/react";
import { memo } from "react";
import type { TutkintoPalkkaItem } from "@/api/dataValidation";
import { numberFormat } from "@/lib/statistics";
import { DEGREE_LEVEL_LABELS, formatRate } from "@/pages/tyollistyminen/lib/tyollistyminen";

interface DegreeEmploymentCardProps {
  degree: TutkintoPalkkaItem;
}

function DegreeEmploymentCard({ degree }: DegreeEmploymentCardProps) {
  return (
    <Card.Root as="li" size="md">
      <Card.Header pb={4}>
        <Stack gap={2}>
          <HStack flexWrap="wrap" gap={2}>
            <Badge bg="brand" color="brand.fg" size="sm">
              {DEGREE_LEVEL_LABELS[degree.taso]}
            </Badge>
            <Text color="fg.muted" fontSize="xs">
              {degree.ala}
            </Text>
          </HStack>
          <Text fontSize={{ base: "sm", md: "lg" }} fontWeight="semibold" textWrap="pretty">
            {degree.nimi}
          </Text>
        </Stack>
      </Card.Header>
      <Card.Body pt={0}>
        <Stack>
          <Separator />
          <SimpleGrid columns={2}>
            <Stat.Root gap={1} pe={3} size={{ base: "sm", md: "md" }}>
              <Stat.Label color="fg.muted" fontSize={{ base: "xs", md: "sm" }}>
                Mediaanipalkka (1 v)
              </Stat.Label>
              <Stat.ValueText
                color="fg.accent"
                fontSize={{ base: "md", md: "lg" }}
                fontVariantNumeric="tabular-nums"
                fontWeight="semibold"
              >
                {numberFormat.format(degree.mediaaniPalkka)} €/kk
              </Stat.ValueText>
            </Stat.Root>

            <Stat.Root borderColor="border" borderInlineStartWidth="1px" gap={1} ps={3} size={{ base: "sm", md: "md" }}>
              <Stat.Label color="fg.muted" fontSize={{ base: "xs", md: "sm" }}>
                Työllisyys (1 v)
              </Stat.Label>
              <Stat.ValueText
                fontSize={{ base: "md", md: "lg" }}
                fontVariantNumeric="tabular-nums"
                fontWeight="semibold"
              >
                {formatRate(degree.tyollisyys1v)}
              </Stat.ValueText>
            </Stat.Root>
          </SimpleGrid>
        </Stack>
      </Card.Body>
    </Card.Root>
  );
}

export default memo(DegreeEmploymentCard);
