import { Flex, Heading, Stack, Text } from "@chakra-ui/react";
import type { ReactNode } from "react";

const TOP = "M0 10C30 10 50 0 90 0S170 16 230 16S300 4 340 4S450 10 480 10V16H0Z";
const BOTTOM = "M0 6C40 6 90 16 150 16S210 2 260 2S350 12 390 12S450 6 480 6V0H0Z";

/** CSS mask with wavy top and bottom edges. The wave tile is stretched to tileWidth x waveHeight px and repeated sideways. */
function wavyMask(tileWidth: number, waveHeight: number) {
  const size = `${tileWidth}px ${waveHeight}px`;
  const wave = (path: string) =>
    `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${tileWidth}' height='${waveHeight}' viewBox='0 0 480 16' preserveAspectRatio='none'%3E%3Cpath d='${path}'/%3E%3C/svg%3E")`;
  return [
    `${wave(TOP)} top left / ${size} repeat-x`,
    // The solid middle layer overlaps each wave by 1px to hide seams.
    `linear-gradient(#000, #000) center / 100% calc(100% - ${2 * waveHeight - 2}px) no-repeat`,
    `${wave(BOTTOM)} bottom left / ${size} repeat-x`,
  ].join(", ");
}

const WAVY_MASK = wavyMask(480, 16);

interface PageIntroProps {
  title: ReactNode;
  description: ReactNode;
}

export default function PageIntro({ title, description }: PageIntroProps) {
  return (
    <Flex
      alignItems="center"
      as="header"
      bg="brand"
      color="brand.fg"
      css={{ mask: WAVY_MASK, WebkitMask: WAVY_MASK }}
      justifyContent="center"
      mb={{ base: 6, md: 10 }}
      minH={{ base: "184px", md: "192px" }}
      // On desktop the background is as wide as PageContainer's content, keeping the same side gutters.
      mx={{ md: "auto" }}
      pb={{ base: 8, md: 0 }}
      pt={{ base: 8, md: 0 }}
      px={{ base: 4, md: 6 }}
      width={{ base: "100%", md: "min(60rem, calc(100% - 3rem))" }}
    >
      <Stack alignItems="start" gap={1} width="100%">
        <Heading
          as="h1"
          fontSize={{ base: "24px", md: "36px" }}
          fontWeight="semibold"
          lineHeight={{ base: "32px", md: "40px" }}
          textWrap="balance"
        >
          {title}
        </Heading>
        <Text
          color="brand.fg"
          fontSize={{ base: "14px", md: "18px" }}
          lineHeight={{ base: "20px", md: "25px" }}
          textWrap="pretty"
          width="100%"
        >
          {description}
        </Text>
      </Stack>
    </Flex>
  );
}
