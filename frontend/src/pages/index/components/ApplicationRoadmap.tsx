import { Box, Flex, Heading, HStack, Link, Stack } from "@chakra-ui/react";
import { HiOutlineArrowRight } from "react-icons/hi";

export interface RoadmapAction {
  href: string;
  label: string;
  external?: boolean;
}

export interface RoadmapStep {
  title: string;
  actions: RoadmapAction[];
}

export const TOINEN_ASTE_STEPS: RoadmapStep[] = [
  {
    title: "Löydä sopiva koulutus",
    actions: [{ href: "/koulutukset/toinen-aste/", label: "Selaa toisen asteen koulutuksia" }],
  },
  {
    title: "Tutki pisterajoja",
    actions: [{ href: "/lukiot/", label: "Lukioiden keskiarvorajat" }],
  },
  {
    title: "Laske keskiarvosi ja pisteesi",
    actions: [{ href: "/yhteishakulaskuri/", label: "Yhteishakulaskuri" }],
  },
  {
    title: "Kokoa oma hakulista",
    actions: [{ href: "/oma-hakulista/", label: "Avaa oma hakulista" }],
  },
  {
    title: "Hae Opintopolussa",
    actions: [{ href: "https://opintopolku.fi/", label: "Opintopolku.fi", external: true }],
  },
];

export const KORKEAKOULUTUS_STEPS: RoadmapStep[] = [
  {
    title: "Löydä sopiva koulutus",
    actions: [{ href: "/koulutukset/", label: "Selaa korkeakoulujen koulutuksia" }],
  },
  {
    title: "Tutki pisterajoja",
    actions: [{ href: "/pisterajat/", label: "Korkeakoulujen pisterajat" }],
  },
  {
    title: "Laske todistusvalintapisteesi",
    actions: [{ href: "/todistusvalintalaskuri/", label: "Todistusvalintalaskuri" }],
  },
  {
    title: "Kokoa oma hakulista",
    actions: [{ href: "/oma-hakulista/", label: "Avaa oma hakulista" }],
  },
  {
    title: "Hae Opintopolussa",
    actions: [{ href: "https://opintopolku.fi/", label: "Opintopolku.fi", external: true }],
  },
];

export default function ApplicationRoadmap({ steps }: { steps: RoadmapStep[] }) {
  return (
    <Stack as="ol" gap={0} listStyleType="none" width="100%">
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        return (
          <Flex as="li" gap={{ base: 4, md: 5 }} key={step.title}>
            <Flex align="center" direction="column" flexShrink={0}>
              <Flex
                align="center"
                bg="brand"
                borderRadius="full"
                boxSize={8}
                color="brand.fg"
                flexShrink={0}
                fontSize="sm"
                fontVariantNumeric="tabular-nums"
                fontWeight="bold"
                justify="center"
              >
                {index + 1}
              </Flex>
              {!isLast && <Box bg="brand" flex={1} minH={6} my={1.5} opacity={0.55} width="2px" />}
            </Flex>

            <Stack flex={1} gap={1} pb={isLast ? 0 : 9}>
              <Flex align="center" minH={8}>
                <Heading as="h3" fontSize={{ base: "md", md: "lg" }} fontWeight="semibold" lineHeight="short">
                  {step.title}
                </Heading>
              </Flex>

              <HStack gap={4} wrap="wrap">
                {step.actions.map(({ href, label, external }) => (
                  <Link
                    alignItems="center"
                    color="fg.muted"
                    display="inline-flex"
                    fontSize={{ base: "sm", md: "md" }}
                    gap={1.5}
                    href={href}
                    key={href}
                    rel={external ? "noopener noreferrer" : undefined}
                    target={external ? "_blank" : undefined}
                    textDecoration="underline"
                  >
                    <span>{label}</span>
                    <HiOutlineArrowRight aria-hidden="true" size="0.95em" />
                  </Link>
                ))}
              </HStack>
            </Stack>
          </Flex>
        );
      })}
    </Stack>
  );
}
