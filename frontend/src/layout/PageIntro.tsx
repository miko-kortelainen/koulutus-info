import { Flex, Heading, Stack, Text } from "@chakra-ui/react";
import type { ReactNode } from "react";

// One 480x16 wave tile per edge, repeated sideways; the solid middle layer overlaps each by 1px to hide seams.
const wave = (path: string) =>
  `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='480' height='16'%3E%3Cpath d='${path}'/%3E%3C/svg%3E")`;
const WAVY_MASK = [
  `${wave("M0 10C30 10 50 0 90 0S170 16 230 16S300 4 340 4S450 10 480 10V16H0Z")} top left / 480px 16px repeat-x`,
  "linear-gradient(#000, #000) center / 100% calc(100% - 30px) no-repeat",
  `${wave("M0 6C40 6 90 16 150 16S210 2 260 2S350 12 390 12S450 6 480 6V0H0Z")} bottom left / 480px 16px repeat-x`,
].join(", ");

interface PageIntroProps {
  title: ReactNode;
  description: ReactNode;
}

export default function PageIntro({ title, description }: PageIntroProps) {
  return (
    <Flex
      alignItems="center"
      as="header"
      bg="#7DB35B"
      color="#1A1A1A"
      css={{ mask: WAVY_MASK, WebkitMask: WAVY_MASK }}
      justifyContent="center"
      mb={{ base: 6, md: 10 }}
      minH={{ base: "184px", md: "192px" }}
      pb={{ base: 8, md: 0 }}
      pt={{ base: 8, md: 0 }}
      px={{ base: 4, md: 6 }}
    >
      <Stack alignItems="start" gap={1} width={{ base: "100%", md: "60rem" }}>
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
          color="#1A1A1A"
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
